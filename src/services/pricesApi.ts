/**
 * Shared fetcher for /api/prices.php — the Hostinger PHP endpoint that
 * replaced the Firebase Cloud Function proxies (those required paid billing).
 * One memoized request serves both the Alpha Vantage and FRED services.
 */

export interface LivePrices {
  updated: number;
  commodities: Record<string, { value: string; unit: string; date: string; change: number }>;
  fred: Record<
    string,
    { id: string; title: string; units: string; lastUpdated: string; latestValue: string; change: number }
  >;
}

const TTL_MS = 5 * 60 * 1000;

let cached: { value: LivePrices | null; expiresAt: number } | null = null;
let inflight: Promise<LivePrices | null> | null = null;

/** Resolves null on any failure — callers fall back to their static mocks. */
export function getLivePrices(): Promise<LivePrices | null> {
  if (cached && Date.now() < cached.expiresAt) return Promise.resolve(cached.value);
  if (inflight) return inflight;

  inflight = fetch('/api/prices.php')
    .then((r) => (r.ok ? (r.json() as Promise<LivePrices>) : null))
    .catch(() => null)
    .then((value) => {
      // Failures are cached for the TTL too — no retry storm against a dead endpoint.
      cached = { value, expiresAt: Date.now() + TTL_MS };
      inflight = null;
      return value;
    });

  return inflight;
}
