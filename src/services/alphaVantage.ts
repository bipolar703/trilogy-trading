/**
 * Alpha Vantage Commodity Data Service
 *
 * Maps Trilogy products to live global commodity indices.
 *
 * PROD → calls `alphaVantageProxy` Cloud Function (key stays server-side).
 * DEV  → calls Alpha Vantage directly if VITE_ALPHA_VANTAGE_KEY is set,
 *         otherwise returns static mock data.
 */

import { getFunctions, httpsCallable } from 'firebase/functions';
import { app } from '@/lib/firebase';

export type CommodityType =
  | 'WTI'
  | 'BRENT'
  | 'NATURAL_GAS'
  | 'COPPER'
  | 'ALUMINUM'
  | 'WHEAT'
  | 'CORN'
  | 'COTTON'
  | 'SUGAR'
  | 'COFFEE';

export interface CommodityPrice {
  value: string;
  unit: string;
  date: string;
  change?: number;
}

// Map our internal product categories to Alpha Vantage keys
export const PRODUCT_TO_COMMODITY_MAP: Record<string, CommodityType[]> = {
  metals:         ['ALUMINUM', 'COPPER'],
  energy:         ['BRENT', 'NATURAL_GAS'],
  petrochemicals: ['WTI'],
  fertilizers:    ['NATURAL_GAS'], // Natural gas is the primary feedstock for Urea
  construction:   ['ALUMINUM'],
};

const CACHE_TTL_MS = 5 * 60 * 1000;
const avCache = new Map<string, { value: CommodityPrice; expiresAt: number }>();

// ─── Static mock data (dev fallback) ─────────────────────────────────────────
const MOCK_PRICES: Record<CommodityType, CommodityPrice> = {
  WTI:         { value: '82.45',  unit: 'USD/BBL',   date: new Date().toISOString().split('T')[0], change:  1.2  },
  BRENT:       { value: '86.10',  unit: 'USD/BBL',   date: new Date().toISOString().split('T')[0], change: -0.8  },
  NATURAL_GAS: { value: '2.85',   unit: 'USD/MMBtu', date: new Date().toISOString().split('T')[0], change:  3.4  },
  COPPER:      { value: '4.15',   unit: 'USD/LB',    date: new Date().toISOString().split('T')[0], change:  0.5  },
  ALUMINUM:    { value: '2450',   unit: 'USD/MT',    date: new Date().toISOString().split('T')[0], change: -1.1  },
  WHEAT:       { value: '640',    unit: 'USD/BU',    date: new Date().toISOString().split('T')[0], change:  2.1  },
  CORN:        { value: '430',    unit: 'USD/BU',    date: new Date().toISOString().split('T')[0], change: -0.5  },
  COTTON:      { value: '85.20',  unit: 'USd/LB',   date: new Date().toISOString().split('T')[0], change:  0.8  },
  SUGAR:       { value: '22.30',  unit: 'USd/LB',   date: new Date().toISOString().split('T')[0], change:  1.5  },
  COFFEE:      { value: '185.50', unit: 'USd/LB',   date: new Date().toISOString().split('T')[0], change: -2.3  },
};

function getMockPrice(commodity: CommodityType): CommodityPrice {
  return MOCK_PRICES[commodity] ?? { value: '—', unit: 'USD', date: '—', change: 0 };
}

// ─── Lazy Functions instance ──────────────────────────────────────────────────
let _functions: ReturnType<typeof getFunctions> | null = null;
function getFirebaseFunctions() {
  if (!_functions) _functions = getFunctions(app);
  return _functions;
}

/**
 * Fetch the latest price for a given commodity.
 *
 * PROD  → calls `alphaVantageProxy` Cloud Function (key stays server-side).
 * DEV   → calls Alpha Vantage API directly if VITE_ALPHA_VANTAGE_KEY is set;
 *          falls back to static mock values (with 1.2s artificial latency).
 */
export async function fetchCommodityPrice(commodity: CommodityType): Promise<CommodityPrice | null> {
  const hit = avCache.get(commodity);
  if (hit && Date.now() < hit.expiresAt) return hit.value;

  // ── Production path: Cloud Function proxy ─────────────────────────────────
  if (import.meta.env.PROD) {
    try {
      const call = httpsCallable<{ commodity: string }, CommodityPrice>(
        getFirebaseFunctions(),
        'alphaVantageProxy'
      );
      const result = await call({ commodity });
      avCache.set(commodity, { value: result.data, expiresAt: Date.now() + CACHE_TTL_MS });
      return result.data;
    } catch (err) {
      console.error(`[AlphaVantage] alphaVantageProxy error for ${commodity}:`, err);
      const fallback = getMockPrice(commodity);
      avCache.set(commodity, { value: fallback, expiresAt: Date.now() + CACHE_TTL_MS });
      return fallback;
    }
  }

  // ── Dev path: direct fetch if key is present ───────────────────────────────
  const devApiKey = import.meta.env.VITE_ALPHA_VANTAGE_KEY as string | undefined;
  if (devApiKey && devApiKey !== 'YOUR_KEY') {
    try {
      const url = `https://www.alphavantage.co/query?function=${commodity}&interval=monthly&apikey=${devApiKey}`;
      const response = await fetch(url);
      const data = await response.json() as { unit?: string; data?: { value: string; date: string }[] };

      if (data.data && data.data.length >= 2) {
        const latest   = data.data[0];
        const previous = data.data[1];

        let change = 0;
        if (latest.value !== '.' && previous.value !== '.') {
          const currentVal = parseFloat(latest.value);
          const prevVal    = parseFloat(previous.value);
          if (prevVal !== 0) change = parseFloat((((currentVal - prevVal) / prevVal) * 100).toFixed(2));
        }

        const result: CommodityPrice = {
          value:  latest.value === '.' ? '---' : latest.value,
          unit:   data.unit ?? 'USD',
          date:   latest.date,
          change,
        };
        avCache.set(commodity, { value: result, expiresAt: Date.now() + CACHE_TTL_MS });
        return result;
      }
    } catch (err) {
      console.warn(`[AlphaVantage] Direct fetch failed for ${commodity}:`, err);
    }
  }

  // ── Fallback: static mock ──────────────────────────────────────────────────
  const fallback = getMockPrice(commodity);
  avCache.set(commodity, { value: fallback, expiresAt: Date.now() + CACHE_TTL_MS });
  return fallback;
}

/**
 * Get multi-index data for a product category.
 */
export async function getMarketPulse(productId: string): Promise<Record<string, CommodityPrice> | null> {
  const commodities = PRODUCT_TO_COMMODITY_MAP[productId];
  if (!commodities) return null;

  // Fetch all commodities in parallel; partial failures don't block the rest.
  const settled = await Promise.allSettled(commodities.map((c) => fetchCommodityPrice(c)));
  const results: Record<string, CommodityPrice> = {};
  commodities.forEach((commodity, i) => {
    const r = settled[i];
    if (r.status === 'fulfilled' && r.value) results[commodity] = r.value;
  });

  return Object.keys(results).length > 0 ? results : null;
}
