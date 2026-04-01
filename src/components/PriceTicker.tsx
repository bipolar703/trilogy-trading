import { motion } from 'framer-motion'

const TICKER_ITEMS = [
  { symbol: 'UREA',    label: 'Urea 46%N',      price: 312.50,  change: +2.3, unit: '/MT'  },
  { symbol: 'DAP',     label: 'DAP',             price: 578.00,  change: -0.8, unit: '/MT'  },
  { symbol: 'REBAR',   label: 'Steel Rebar',     price: 524.75,  change: +1.1, unit: '/MT'  },
  { symbol: 'BRENT',   label: 'Brent Crude',     price: 83.42,   change: -0.4, unit: '/bbl' },
  { symbol: 'HDPE',    label: 'HDPE Granules',   price: 1140.00, change: +0.6, unit: '/MT'  },
  { symbol: 'CEMENT',  label: 'OPC Cement',      price: 98.20,   change: +0.2, unit: '/MT'  },
  { symbol: 'HRC',     label: 'Hot Rolled Coil', price: 612.00,  change: -1.5, unit: '/MT'  },
  { symbol: 'GASOIL',  label: 'Gas Oil 0.1%',    price: 762.30,  change: +0.9, unit: '/MT'  },
  { symbol: 'BITUMEN', label: 'Bitumen 60/70',   price: 410.00,  change: -0.3, unit: '/MT'  },
  { symbol: 'NPK',     label: 'NPK 15-15-15',    price: 445.00,  change: +1.8, unit: '/MT'  },
]

const DISPLAY_ITEMS = [...TICKER_ITEMS, ...TICKER_ITEMS]

export default function PriceTicker() {
  return (
    <div className="fixed top-[72px] left-0 right-0 z-40 h-10 flex items-center glass-premium border-y border-white/5 overflow-hidden saturate-[1.8]">
      {/* 🔮 Antigravity Noise Overlay */}
      <div className="noise-overlay" />

      {/* 🏛️ Institutional Label */}
      <div className="shrink-0 flex items-center gap-2.5 px-4 lg:px-6 border-r border-white/10 bg-[#050d1a]/80 h-full relative z-10 shadow-[4px_0_15px_rgba(0,0,0,0.5)]">
        <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse" />
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gold-500/80 font-mono">
          Market.Pulse
        </span>
      </div>

      {/* 🚀 High-Frequency Scrolling track */}
      <div className="flex-1 overflow-hidden h-full flex items-center relative z-10">
        <motion.div 
          animate={{ x: [0, -1500] }}
          transition={{ 
            duration: 40, 
            repeat: Infinity, 
            ease: "linear" 
          }}
          className="flex whitespace-nowrap"
        >
          {DISPLAY_ITEMS.map((item, index) => (
            <div key={index} className="flex items-center gap-4 px-10 border-r border-white/[0.03]">
              <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.25em] font-mono">
                {item.symbol}
              </span>
              <span className="text-[12px] font-bold text-white/90 font-mono tracking-tight">
                ${item.price.toFixed(2)}
                <span className="text-[10px] text-white/40 ml-1 font-light italic">{item.unit}</span>
              </span>
              <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-black ${
                item.change >= 0 
                  ? 'text-emerald-400 bg-emerald-400/5 shadow-[0_0_10px_rgba(16,185,129,0.1)]' 
                  : 'text-red-400 bg-red-400/5 shadow-[0_0_10px_rgba(248,113,113,0.1)]'
              }`}>
                {item.change >= 0 ? '▲' : '▼'} {Math.abs(item.change)}%
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}
