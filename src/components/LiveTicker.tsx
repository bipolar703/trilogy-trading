import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { fetchCommodityPrice, CommodityPrice, CommodityType } from '@/services/alphaVantage';
import { useVisibilityChange } from '@/hooks/useVisibilityChange';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

const TICKER_COMMODITIES: CommodityType[] = ['BRENT', 'NATURAL_GAS', 'COPPER', 'ALUMINUM', 'WTI'];
const REFRESH_INTERVAL = 5 * 60 * 1000;

const CACHE_KEY = 'trilogy_ticker_cache'
const CACHE_TTL = REFRESH_INTERVAL  // reuse the existing 5-min constant

function readCache(): Record<string, CommodityPrice> | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const { ts, data } = JSON.parse(raw) as { ts: number; data: Record<string, CommodityPrice> }
    if (Date.now() - ts > CACHE_TTL) return null
    return data
  } catch {
    return null
  }
}

function writeCache(data: Record<string, CommodityPrice>) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }))
  } catch {
    // sessionStorage may be unavailable in private mode — silently ignore
  }
}

export default function LiveTicker() {
  const prefersReducedMotion = useReducedMotion();
  const [prices, setPrices] = useState<Record<string, CommodityPrice>>(() => readCache() ?? {});
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fetchingRef = useRef(false);

  const loadPrices = useCallback(async () => {
    if (fetchingRef.current) return;
    const cached = readCache();
    if (cached) { setPrices(cached); return; }
    fetchingRef.current = true;
    try {
      const entries = await Promise.all(
        TICKER_COMMODITIES.map(async (symbol) => {
          const data = await fetchCommodityPrice(symbol);
          return data ? ([symbol, data] as const) : null;
        })
      );
      const results = Object.fromEntries(entries.filter(Boolean) as [string, CommodityPrice][]);
      setPrices(results);
      writeCache(results);
    } finally {
      fetchingRef.current = false;
    }
  }, []);

  const startInterval = useCallback(() => {
    if (intervalRef.current) return;
    intervalRef.current = setInterval(loadPrices, REFRESH_INTERVAL);
  }, [loadPrices]);

  const stopInterval = useCallback(() => {
    if (!intervalRef.current) return;
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }, []);

  useEffect(() => {
    loadPrices().then(startInterval);
    return stopInterval;
  }, [loadPrices, startInterval, stopInterval]);

  useVisibilityChange(useCallback((hidden: boolean) => {
    if (hidden) {
      stopInterval();
    } else {
      loadPrices().then(startInterval);
    }
  }, [loadPrices, startInterval, stopInterval]));

  if (Object.keys(prices).length === 0) {
    return <div className="w-full bg-navy-850/80 border-b border-white/[0.03] h-10 flex items-center px-12" />;
  }

  return (
    <div
      className="w-full bg-navy-850/80 border-b border-white/[0.03] py-2 overflow-hidden flex items-center relative z-[60]"
      role="region"
      aria-label="Live commodity price ticker"
      aria-live="off"
      style={{ touchAction: 'pan-y' }}
    >
      <span className="sr-only">Live commodity price updates. Use the main navigation to browse product categories.</span>
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-navy-950 to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-navy-950 to-transparent z-10" />

      <div
        className="flex gap-12 whitespace-nowrap px-12"
        style={prefersReducedMotion
          ? undefined  // no animation → no willChange: promoting a static layer wastes GPU memory
          : { animation: 'ticker-scroll 40s linear infinite', willChange: 'transform' }}
      >
        {[...Array(2)].map((_, i) => (
          <div key={i} className="flex gap-12 items-center">
            {Object.entries(prices).map(([symbol, data]) => (
              <div key={symbol} className="flex items-center gap-3 group">
                <span className="text-xs font-black uppercase tracking-widest text-white/55 group-hover:text-gold-500/50 transition-colors">
                  {symbol.replace('_', ' ')}
                </span>
                <span className="text-[0.6875rem] font-mono font-bold text-white/80">
                  {data.value}
                </span>
                <div
                  className="flex items-center gap-1 text-[0.6875rem] font-bold"
                  style={{ color: (data.change || 0) >= 0 ? 'var(--tick-up)' : 'var(--tick-dn)' }}
                >
                  {(data.change || 0) >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {Math.abs(data.change || 0)}%
                </div>
                <div className="w-1 h-1 rounded-full bg-white/5 mx-2" />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="absolute left-6 flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/20 z-20">
        <Activity size={10} className="text-gold-500 animate-pulse" />
        <span className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-gold-500">Market Pulse</span>
      </div>
    </div>
  );
}
