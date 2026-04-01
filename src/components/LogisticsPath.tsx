import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import {
  Factory, ShieldCheck, Anchor, Ship, MapPin, Building2, Truck
} from 'lucide-react'

const NODES = [
  { icon: Factory,     label: 'Supplier',            sub: 'Verified Origin',      x: 60,  y: 120 },
  { icon: ShieldCheck, label: 'SGS Inspection',       sub: 'COA Issued',           x: 220, y: 60  },
  { icon: Anchor,      label: 'Port of Loading',      sub: 'BL Endorsed',          x: 380, y: 120 },
  { icon: Ship,        label: 'Ocean Freight',        sub: 'FCL / Bulk',           x: 540, y: 60  },
  { icon: MapPin,      label: 'Port of Destination',  sub: 'MENA Entry',           x: 700, y: 120 },
  { icon: Building2,   label: 'Buyer',                sub: 'Final Delivery',       x: 860, y: 60  },
]

// SVG path connecting all node centers
const PATH_DATA = `M 60,120 C 140,120 140,60 220,60 C 300,60 300,120 380,120 C 460,120 460,60 540,60 C 620,60 620,120 700,120 C 780,120 780,60 860,60`

export default function LogisticsPath() {
  const containerRef = useRef(null)
  const isInView = useInView(containerRef, { once: true, margin: '-100px' })

  return (
    <div ref={containerRef} className="relative w-full overflow-x-auto py-10">
      <div className="relative min-w-[920px] mx-auto h-[200px]">
        {/* SVG layer for paths */}
        <svg
          viewBox="0 0 920 200"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {/* Static ground path */}
          <path
            d={PATH_DATA}
            fill="none"
            stroke="rgba(255,255,255,0.03)"
            strokeWidth="3"
            strokeDasharray="8 8"
          />

          {/* Animated path drawing in */}
          <motion.path
            d={PATH_DATA}
            fill="none"
            stroke="url(#path-gradient)"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={isInView ? { pathLength: 1, opacity: 1 } : {}}
            transition={{ duration: 2.5, ease: 'easeInOut', delay: 0.2 }}
          />

          <defs>
            <linearGradient id="path-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(212,175,55,0.05)" />
              <stop offset="50%" stopColor="rgba(212,175,55,0.4)" />
              <stop offset="100%" stopColor="rgba(212,175,55,0.8)" />
            </linearGradient>
          </defs>
        </svg>

        {/* Vehicle layer: Using DOM elements with offset-path for better reliability */}
        {isInView && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ 
              offsetDistance: ['0%', '100%'],
              opacity: [0, 1, 1, 0] 
            }}
            transition={{ 
              duration: 8, 
              repeat: Infinity, 
              ease: "linear",
              delay: 1.5 
            }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              offsetPath: `path("${PATH_DATA}")`,
              offsetRotate: 'auto 90deg', // Adjusted for icon orientation
              zIndex: 30,
              pointerEvents: 'none'
            } as any}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gold-400 blur-md opacity-40 scale-150 animate-pulse" />
              <Truck size={22} className="text-gold-500 relative z-10 drop-shadow-[0_0_10px_rgba(212,175,55,0.8)]" />
            </div>
          </motion.div>
        )}

        {/* Nodes layer */}
        {NODES.map((node, i) => {
          const NodeIcon = node.icon
          return (
            <div
              key={i}
              className="absolute pointer-events-none"
              style={{
                left: `${(node.x / 920) * 100}%`,
                top: `${(node.y / 200) * 100}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: 20
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={isInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ delay: 0.4 + i * 0.2, duration: 0.6 }}
                className="relative group"
              >
                {/* Node circle */}
                <div className="w-12 h-12 rounded-full bg-[#0a1222]/90 border border-gold-500/30 flex items-center justify-center shadow-2xl relative overflow-hidden">
                  <div className="absolute inset-0 bg-gold-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <NodeIcon size={18} className="text-gold-500/80 group-hover:text-gold-400 transition-all duration-500" />
                </div>
                
                {/* Ripple effect */}
                <span className="absolute inset-0 rounded-full border border-gold-500/20 animate-ping opacity-10" />

                {/* Text Labels */}
                <div className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-center ${node.y > 100 ? 'top-16' : 'bottom-16'}`}>
                   <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70 mb-1">{node.label}</p>
                   <p className="text-[9px] font-mono text-white/20 uppercase tracking-widest">{node.sub}</p>
                </div>
              </motion.div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
