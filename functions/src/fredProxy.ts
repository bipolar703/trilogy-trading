import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';

const FRED_API_KEY = defineSecret('FRED_API_KEY');

// ─── Allowlist ────────────────────────────────────────────────────────────────
// Only these series IDs may be proxied. Validate before forwarding to FRED
// so the function cannot be used as an arbitrary FRED API relay.
const ALLOWED_SERIES = new Set([
  'WPU0651',         // Nitrogenous Fertilizer PPI
  'PCU325311325311', // Fertilizer Manufacturing
]);

const SERIES_TITLES: Record<string, string> = {
  'WPU0651':         'Nitrogenous Fertilizer PPI',
  'PCU325311325311': 'Fertilizer Manufacturing',
};

interface FredProxyRequest {
  seriesId: string;
}

interface FredProxyResponse {
  id: string;
  title: string;
  units: string;
  lastUpdated: string;
  latestValue: string;
  change: number;
  isMockData: false;
}

/**
 * HTTPS Callable that fetches the latest FRED observation for a whitelisted
 * series ID. The FRED_API_KEY never leaves the server.
 *
 * Client usage:
 *   httpsCallable(getFunctions(app), 'fredProxy')({ seriesId: 'WPU0651' })
 */
export const fredProxy = onCall<FredProxyRequest>(
  { secrets: [FRED_API_KEY], timeoutSeconds: 15, enforceAppCheck: true },
  async (request): Promise<FredProxyResponse> => {
    const { seriesId } = request.data;

    if (!seriesId || typeof seriesId !== 'string') {
      throw new HttpsError('invalid-argument', 'seriesId is required');
    }

    if (!ALLOWED_SERIES.has(seriesId)) {
      throw new HttpsError('invalid-argument', `seriesId "${seriesId}" is not in the allowlist`);
    }

    const apiKey = FRED_API_KEY.value();
    if (!apiKey) {
      throw new HttpsError('failed-precondition', 'FRED_API_KEY secret is not set');
    }

    const url =
      `https://api.stlouisfed.org/fred/series/observations` +
      `?series_id=${seriesId}&api_key=${apiKey}&file_type=json&sort_order=desc&limit=2`;

    let body: { observations?: { value: string; date: string }[] };

    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new HttpsError('unavailable', `FRED API responded with ${res.status}`);
      }
      body = await res.json() as typeof body;
    } catch (err) {
      if (err instanceof HttpsError) throw err;
      throw new HttpsError('unavailable', 'Could not reach FRED API');
    }

    const obs = body.observations;
    if (!obs || obs.length < 2) {
      throw new HttpsError('not-found', `No observations returned for series ${seriesId}`);
    }

    const currentVal = parseFloat(obs[0].value);
    const prevVal    = parseFloat(obs[1].value);
    const change     = parseFloat((((currentVal - prevVal) / prevVal) * 100).toFixed(2));

    return {
      id:          seriesId,
      title:       SERIES_TITLES[seriesId] ?? seriesId,
      units:       'Index (Base 100)',
      lastUpdated: obs[0].date,
      latestValue: obs[0].value,
      change,
      isMockData:  false,
    };
  }
);
