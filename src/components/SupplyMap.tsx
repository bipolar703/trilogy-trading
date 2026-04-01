import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const REGIONS = [
  {
    id: 'europe',
    label: 'Europe',
    products: ['Steel Rebar', 'Hot Rolled Coils', 'NPK Blends'],
    cx: 480, cy: 140,
    points: '420,90 500,80 540,100 530,160 480,175 430,165 400,140',
    color: '#d4af37',
  },
  {
    id: 'asia',
    label: 'Asia & China',
    products: ['Urea 46%N', 'DAP', 'HDPE', 'PP Granules', 'PVC Resin'],
    cx: 720, cy: 180,
    points: '580,100 750,90 820,130 800,200 720,230 640,210 590,170',
    color: '#d4af37',
  },
  {
    id: 'americas',
    label: 'Americas',
    products: ['Ammonium Sulphate', 'MAP', 'Gas Oil', 'Bitumen'],
    cx: 200, cy: 200,
    points: '130,100 250,90 280,150 260,250 200,280 150,250 120,180',
    color: '#d4af37',
  },
  {
    id: 'africa',
    label: 'North Africa',
    products: ['Cement OPC', 'Pozzolana', 'Diesel', 'Fuel Oil'],
    cx: 460, cy: 260,
    points: '400,220 510,215 530,280 490,320 430,315 390,280',
    color: '#d4af37',
  },
  {
    id: 'gulf',
    label: 'Gulf & MENA',
    products: ['LPG', 'Gas Oil 0.1%', 'Bitumen', 'Copper Wire'],
    cx: 580, cy: 250,
    points: '545,225 620,220 640,265 610,295 560,290 535,265',
    color: '#d4af37',
  },
]

const HUB = { cx: 535, cy: 235 }

export default function SupplyMap() {
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null)

  return (
    <div className="w-full">
      <div className="relative w-full aspect-[2/1] rounded-2xl overflow-hidden bg-[#03050a] border border-white/[0.04]">
        <svg viewBox="0 0 1000 500" className="w-full h-full">
          {/* Ocean background */}
          <rect width="1000" height="500" fill="transparent" />

          {/* 🌐 Grid lines (subtle) */}
          {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((i) => (
            <React.Fragment key={i}>
              <line x1="0" y1={i * 5} x2="1000" y2={i * 5} stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
              <line x1={i * 10} y1="0" x2={i * 10} y2="500" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
            </React.Fragment>
          ))}

          {/* Region polygons */}
          {REGIONS.map((region) => (
            <polygon
              key={region.id}
              points={region.points}
              fill={hoveredRegion === region.id ? 'rgba(212,175,55,0.25)' : 'rgba(212,175,55,0.06)'}
              stroke={hoveredRegion === region.id ? 'rgba(212,175,55,0.6)' : 'rgba(212,175,55,0.15)'}
              strokeWidth="1"
              className="cursor-pointer transition-all duration-300"
              onMouseEnter={() => setHoveredRegion(region.id)}
              onMouseLeave={() => setHoveredRegion(null)}
            />
          ))}

          {/* ⚡ Animated trade route lines from each region to HUB */}
          {REGIONS.map((region, i) => (
            <motion.path
              key={region.id}
              d={`M ${region.cx} ${region.cy} Q ${(region.cx + HUB.cx) / 2} ${(region.cy + HUB.cy) / 2 - 20} ${HUB.cx} ${HUB.cy}`}
              fill="none"
              stroke="url(#route-gradient)"
              strokeWidth="1.5"
              strokeDasharray="4 8"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ 
                pathLength: 1, 
                opacity: hoveredRegion === region.id ? 0.8 : 0.2,
                strokeDashoffset: [0, -12]
              }}
              transition={{
                pathLength: { duration: 2, delay: i * 0.2 },
                opacity: { duration: 0.5 },
                strokeDashoffset: { duration: 2, repeat: Infinity, ease: "linear" }
              }}
            />
          ))}

          {/* 📍 Hub — Amman pulsing dot */}
          <g>
            <motion.circle 
              cx={HUB.cx} cy={HUB.cy} r="15" 
              fill="rgba(212,175,55,0.15)"
              animate={{ scale: [1, 1.8, 1], opacity: [0.3, 0, 0.3] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
            <circle cx={HUB.cx} cy={HUB.cy} r="6" fill="#d4af37" className="shadow-[0_0_15px_rgba(212,175,55,0.5)]" />
            <circle cx={HUB.cx} cy={HUB.cy} r="2" fill="white" />
          </g>

          <defs>
            <linearGradient id="route-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#d4af37" stopOpacity="0" />
              <stop offset="50%" stopColor="#d4af37" stopOpacity="1" />
              <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Region labels */}
          {REGIONS.map((region) => (
            <text
              key={region.id}
              x={region.cx}
              y={region.cy - 18}
              textAnchor="middle"
              fontSize="9"
              fontFamily="monospace"
              fontWeight="bold"
              fill={hoveredRegion === region.id ? 'rgba(212,175,55,0.9)' : 'rgba(255,255,255,0.25)'}
              className="uppercase tracking-widest pointer-events-none transition-all duration-300 select-none"
            >
              {region.label}
            </text>
          ))}

          {/* 🟢 Source dots */}
          {REGIONS.map((region) => (
            <motion.circle
              key={region.id}
              cx={region.cx} cy={region.cy}
              r="4.5"
              fill={hoveredRegion === region.id ? '#d4af37' : 'rgba(212,175,55,0.4)'}
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
              whileHover={{ scale: 1.5, stroke: 'rgba(212,175,55,1)' }}
              className="cursor-pointer transition-colors duration-300"
              onMouseEnter={() => setHoveredRegion(region.id)}
              onMouseLeave={() => setHoveredRegion(null)}
            />
          ))}
        </svg>
      </div>

      {/* Tooltip area below */}
      <div className="h-24 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {hoveredRegion ? (
            <motion.div
              key={hoveredRegion}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="text-center"
            >
              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-gold-500 mb-3">
                {REGIONS.find((r) => r.id === hoveredRegion)?.label} — Key Commodities
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {REGIONS.find((r) => r.id === hoveredRegion)?.products.map((p) => (
                  <span
                    key={p}
                    className="px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/20 text-[10px] text-gold-300 font-bold"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[10px] text-white/20 uppercase tracking-[0.3em] font-black"
            >
              Hover a region to explore sourcing origins
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
