import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { fetchCommodityPrice, CommodityPrice, CommodityType } from '@/services/alphaVantage';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

const TICKER_COMMODITIES: CommodityType[] = ['BRENT', 'NATURAL_GAS', 'COPPER', 'ALUMINUM', 'WTI'];

export default function LiveTicker() {
  const [prices, setPrices] = useState<Record<string, CommodityPrice>>({});

  useEffect(() => {
    const loadPrices = async () => {
      const results: Record<string, CommodityPrice> = {};
      for (const symbol of TICKER_COMMODITIES) {
        const data = await fetchCommodityPrice(symbol);
        if (data) results[symbol] = data;
      }
      setPrices(results);
    };

    loadPrices();
    // Refresh every 5 minutes to stay within API limits
    const interval = setInterval(loadPrices, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Maintain layout stability even when loading
  if (Object.keys(prices).length === 0) {
    return <div className="w-full bg-[#05070a]/80 backdrop-blur-md border-b border-white/[0.03] h-10 flex items-center px-12" />;
  }

  return (
    <div className="w-full bg-[#05070a]/80 backdrop-blur-md border-b border-white/[0.03] py-2 overflow-hidden flex items-center relative z-[60]">
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[#05070a] to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[#05070a] to-transparent z-10" />
      
      <motion.div 
        className="flex gap-12 whitespace-nowrap px-12"
        animate={{ x: [0, -1000] }}
        transition={{ 
          duration: 40, 
          repeat: Infinity, 
          ease: "linear" 
        }}
      >
        {[...Array(2)].map((_, i) => (
          <div key={i} className="flex gap-12 items-center">
            {Object.entries(prices).map(([symbol, data]) => (
              <div key={symbol} className="flex items-center gap-3 group">
                <span className="text-[10px] font-black uppercase tracking-widest text-white/30 group-hover:text-gold-500/50 transition-colors">
                  {symbol.replace('_', ' ')}
                </span>
                <span className="text-[11px] font-mono font-bold text-white/80">
                  {data.value}
                </span>
                <div className={`flex items-center gap-1 text-[9px] font-bold ${
                  (data.change || 0) >= 0 ? 'text-emerald-500' : 'text-red-500'
                }`}>
                  {(data.change || 0) >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {Math.abs(data.change || 0)}%
                </div>
                <div className="w-1 h-1 rounded-full bg-white/5 mx-2" />
              </div>
            ))}
          </div>
        ))}
      </motion.div>

      <div className="absolute left-6 flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/20 z-20">
        <Activity size={10} className="text-gold-500 animate-pulse" />
        <span className="text-[8px] font-black uppercase tracking-[0.2em] text-gold-500">Market Pulse</span>
      </div>
    </div>
  );
}
