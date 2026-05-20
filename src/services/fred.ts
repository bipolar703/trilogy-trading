/**
 * FRED (Federal Reserve Economic Data) Service
 *
 * Specialized for fertilizer and agrochemical price indexing.
 * API Documentation: https://fred.stlouisfed.org/docs/api/fred/
 *
 * CORS note: The FRED API does not send CORS headers, so direct browser
 * fetches fail in production. In production (import.meta.env.PROD) this
 * module calls the `fredProxy` Cloud Function instead. In dev it falls
 * back to a direct fetch if VITE_FRED_API_KEY is set, or returns static
 * mock data flagged with isMockData: true so the UI can label them
 * "(indicative)" instead of displaying them as live data.
 */

import { getFunctions, httpsCallable } from 'firebase/functions';
import { app } from '@/lib/firebase';

const DEV_API_KEY = import.meta.env.VITE_FRED_API_KEY as string | undefined;
const BASE_URL = 'https://api.stlouisfed.org/fred';

const CACHE_TTL_MS = 5 * 60 * 1000;
const fredCache = new Map<string, { value: FredSeriesInfo; expiresAt: number }>();

export interface FredSeriesInfo {
  id: string;
  title: string;
  units: string;
  lastUpdated: string;
  latestValue: string;
  change: number;
  /** true when the value is a static fallback, not a live FRED observation */
  isMockData: boolean;
}

// Map our internal product categories to FRED series IDs
export const FRED_SERIES_MAP: Record<string, string[]> = {
  fertilizers: ['WPU0651', 'PCU325311325311'], // Nitrogenous Fertilizer PPI
};

const SERIES_TITLES: Record<string, string> = {
  'WPU0651':         'Nitrogenous Fertilizer PPI',
  'PCU325311325311': 'Fertilizer Manufacturing',
};

// ─── Static fallback values ───────────────────────────────────────────────────
// Used when no live data source is available. Flagged isMockData: true so the
// display component can show an "(indicative)" label instead of live UI.
const MOCK_DATA: Record<string, FredSeriesInfo> = {
  'WPU0651': {
    id: 'WPU0651',
    title: SERIES_TITLES['WPU0651'],
    units: 'Index (Base 100)',
    lastUpdated: '2024-01-01',
    latestValue: '315.2',
    change: -2.4,
    isMockData: true,
  },
  'PCU325311325311': {
    id: 'PCU325311325311',
    title: SERIES_TITLES['PCU325311325311'],
    units: 'Index (Base 100)',
    lastUpdated: '2024-01-01',
    latestValue: '280.5',
    change: 1.1,
    isMockData: true,
  },
};

function getMockFallback(seriesId: string): FredSeriesInfo {
  return MOCK_DATA[seriesId] ?? {
    id: seriesId,
    title: SERIES_TITLES[seriesId] ?? `Index ${seriesId}`,
    units: 'Index',
    lastUpdated: '2024-01-01',
    latestValue: '—',
    change: 0,
    isMockData: true,
  };
}

// ─── Lazy Functions instance ──────────────────────────────────────────────────
let _functions: ReturnType<typeof getFunctions> | null = null;
function getFirebaseFunctions() {
  if (!_functions) _functions = getFunctions(app);
  return _functions;
}

/**
 * Fetch the latest values for a FRED series.
 *
 * PROD  → calls `fredProxy` Cloud Function (key stays server-side).
 * DEV   → calls FRED API directly if VITE_FRED_API_KEY is set; falls back
 *         to static mock values flagged isMockData: true.
 */
export async function fetchFredSeries(seriesId: string): Promise<FredSeriesInfo | null> {
  const hit = fredCache.get(seriesId);
  if (hit && Date.now() < hit.expiresAt) return hit.value;

  // ── Production path: Cloud Function proxy ──────────────────────────────────
  if (import.meta.env.PROD) {
    try {
      const call = httpsCallable<{ seriesId: string }, FredSeriesInfo>(
        getFirebaseFunctions(),
        'fredProxy'
      );
      const result = await call({ seriesId });
      fredCache.set(seriesId, { value: result.data, expiresAt: Date.now() + CACHE_TTL_MS });
      return result.data;
    } catch (err) {
      if (import.meta.env.DEV) console.error(`[FRED] fredProxy error for ${seriesId}:`, err);
      const fallback = getMockFallback(seriesId);
      fredCache.set(seriesId, { value: fallback, expiresAt: Date.now() + CACHE_TTL_MS });
      return fallback;
    }
  }

  // ── Dev path: direct fetch if key is present ───────────────────────────────
  if (DEV_API_KEY && DEV_API_KEY !== 'YOUR_KEY') {
    try {
      const url =
        `${BASE_URL}/series/observations` +
        `?series_id=${seriesId}&api_key=${DEV_API_KEY}&file_type=json&sort_order=desc&limit=2`;
      const response = await fetch(url);
      const data = await response.json() as { observations?: { value: string; date: string }[] };

      if (data.observations && data.observations.length >= 2) {
        const latest   = data.observations[0];
        const previous = data.observations[1];
        const currentVal = parseFloat(latest.value);
        const prevVal    = parseFloat(previous.value);
        const change     = ((currentVal - prevVal) / prevVal) * 100;

        const result: FredSeriesInfo = {
          id:          seriesId,
          title:       SERIES_TITLES[seriesId] ?? seriesId,
          units:       'Index (Base 100)',
          lastUpdated: latest.date,
          latestValue: latest.value,
          change:      parseFloat(change.toFixed(2)),
          isMockData:  false,
        };
        fredCache.set(seriesId, { value: result, expiresAt: Date.now() + CACHE_TTL_MS });
        return result;
      }
    } catch (err) {
      if (import.meta.env.DEV) console.warn(`[FRED] Direct fetch failed for ${seriesId} (CORS expected in browser):`, err);
    }
  }

  // ── Fallback: static mock ──────────────────────────────────────────────────
  const fallback = getMockFallback(seriesId);
  fredCache.set(seriesId, { value: fallback, expiresAt: Date.now() + CACHE_TTL_MS });
  return fallback;
}

/**
 * Get economic data for a product category.
 */
export async function getEconomicPulse(productId: string): Promise<FredSeriesInfo[] | null> {
  const seriesIds = FRED_SERIES_MAP[productId];
  if (!seriesIds) return null;

  // Fetch all series in parallel; partial failures return what succeeded.
  const settled = await Promise.allSettled(seriesIds.map((id) => fetchFredSeries(id)));
  const results = settled
    .filter((r): r is PromiseFulfilledResult<FredSeriesInfo> =>
      r.status === 'fulfilled' && r.value !== null
    )
    .map((r) => r.value);

  return results.length > 0 ? results : null;
}
