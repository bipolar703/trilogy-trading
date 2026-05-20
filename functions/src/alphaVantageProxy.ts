import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';

const ALPHA_VANTAGE_KEY = defineSecret('ALPHA_VANTAGE_KEY');

// ─── Allowlist ────────────────────────────────────────────────────────────────
// Only these Alpha Vantage commodity functions may be requested.
// Prevents the proxy from becoming an arbitrary Alpha Vantage relay.
const ALLOWED_FUNCTIONS = new Set([
  'WTI', 'BRENT', 'NATURAL_GAS', 'COPPER', 'ALUMINUM',
  'WHEAT', 'CORN', 'COTTON', 'SUGAR', 'COFFEE',
]);

interface AlphaVantageProxyRequest {
  commodity: string;
}

interface CommodityPrice {
  value: string;
  unit: string;
  date: string;
  change: number;
}

interface AlphaVantageObservation {
  value: string;
  date: string;
}

interface AlphaVantageResponse {
  unit?: string;
  data?: AlphaVantageObservation[];
}

/**
 * HTTPS Callable that fetches the latest price for a whitelisted Alpha Vantage
 * commodity. The ALPHA_VANTAGE_KEY never leaves the server.
 *
 * Client usage:
 *   httpsCallable(getFunctions(app), 'alphaVantageProxy')({ commodity: 'WTI' })
 */
export const alphaVantageProxy = onCall<AlphaVantageProxyRequest>(
  { secrets: [ALPHA_VANTAGE_KEY], timeoutSeconds: 15, enforceAppCheck: true },
  async (request): Promise<CommodityPrice | null> => {
    const { commodity } = request.data;

    if (!commodity || typeof commodity !== 'string') {
      throw new HttpsError('invalid-argument', 'commodity is required');
    }

    if (!ALLOWED_FUNCTIONS.has(commodity)) {
      throw new HttpsError('invalid-argument', `commodity "${commodity}" is not in the allowlist`);
    }

    const apiKey = ALPHA_VANTAGE_KEY.value();
    if (!apiKey) {
      throw new HttpsError('failed-precondition', 'ALPHA_VANTAGE_KEY secret is not set');
    }

    const url =
      `https://www.alphavantage.co/query` +
      `?function=${commodity}&interval=monthly&apikey=${apiKey}`;

    let body: AlphaVantageResponse;

    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new HttpsError('unavailable', `Alpha Vantage API responded with ${res.status}`);
      }
      body = await res.json() as AlphaVantageResponse;
    } catch (err) {
      if (err instanceof HttpsError) throw err;
      throw new HttpsError('unavailable', 'Could not reach Alpha Vantage API');
    }

    if (!body.data || body.data.length < 2) {
      throw new HttpsError('not-found', `No observations returned for commodity ${commodity}`);
    }

    const latest   = body.data[0];
    const previous = body.data[1];

    let change = 0;
    if (latest.value !== '.' && previous.value !== '.') {
      const currentVal = parseFloat(latest.value);
      const prevVal    = parseFloat(previous.value);
      if (prevVal !== 0) {
        change = parseFloat((((currentVal - prevVal) / prevVal) * 100).toFixed(2));
      }
    }

    return {
      value: latest.value === '.' ? '---' : latest.value,
      unit:  body.unit ?? 'USD',
      date:  latest.date,
      change,
    };
  }
);
