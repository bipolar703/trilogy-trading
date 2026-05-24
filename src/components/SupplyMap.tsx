import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { MapPin } from 'lucide-react'
import { useTouchDevice } from '@/hooks/useTouchDevice'

const REGIONS = [
  {
    id: 'europe',
    label: 'Europe',
    products: ['Steel Rebar', 'Hot Rolled Coils', 'NPK Blends'],
    cx: 480, cy: 132,
    volume: '$2.8B',
    routes: 12,
  },
  {
    id: 'asia',
    label: 'Asia & China',
    products: ['Urea 46%N', 'DAP', 'HDPE', 'PP Granules', 'PVC Resin'],
    cx: 718, cy: 172,
    volume: '$4.2B',
    routes: 18,
  },
  {
    id: 'americas',
    label: 'Americas',
    products: ['Ammonium Sulphate', 'MAP', 'Gas Oil', 'Bitumen'],
    cx: 195, cy: 192,
    volume: '$1.9B',
    routes: 9,
  },
  {
    id: 'africa',
    label: 'N. Africa',
    products: ['Cement OPC', 'Pozzolana', 'Diesel', 'Fuel Oil'],
    cx: 456, cy: 258,
    volume: '$1.1B',
    routes: 7,
  },
  {
    id: 'gulf',
    label: 'Gulf & MENA',
    products: ['LPG', 'Gas Oil 0.1%', 'Bitumen', 'Copper Wire'],
    cx: 576, cy: 246,
    volume: '$3.5B',
    routes: 14,
  },
]

const HUB = { cx: 532, cy: 230 }

function tooltipPos(region: (typeof REGIONS)[0]) {
  let tx = region.cx
  let ty = region.cy - 52
  if (tx < 160) tx = 160
  if (tx > 840) tx = 840
  if (ty < 30) ty = region.cy + 55
  return { x: tx, y: ty }
}

export default function SupplyMap() {
  const [hovered, setHovered] = useState<string | null>(null)
  const prefersReducedMotion = useReducedMotion()
  const isTouch = useTouchDevice()
  const { t } = useTranslation()
  const activeRegion = REGIONS.find((r) => r.id === hovered) ?? null

  const [inView, setInView] = useState(false)

  return (
    <div className="w-full select-none">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-2 px-0.5">
        <div className="flex items-center gap-3">
          <span className="text-[0.6875rem] font-mono font-bold tracking-[0.3em] text-white/50 uppercase">
            {t('supply_map.title')}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
            </span>
            <span className="text-[0.6875rem] font-mono font-bold tracking-widest text-emerald-400/60 uppercase">{t('supply_map.live')}</span>
          </span>
        </div>
        <div className="flex items-center gap-5">
          {[['5', t('supply_map.regions')], ['60', t('supply_map.routes')], ['$13.5B', t('supply_map.volume')]].map(([val, label]) => (
            <span key={label} className="flex items-baseline gap-1">
              <span className="text-[0.6875rem] font-mono font-black text-gold-400">{val}</span>
              <span className="text-[0.6875rem] font-mono text-white/50 uppercase tracking-widest">{label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── SVG Map — desktop only ── */}
      <motion.div
        className="relative w-full aspect-[2/1] rounded-2xl overflow-hidden border border-white/[0.07] shadow-[0_0_80px_rgba(212,175,55,0.06),inset_0_0_0_1px_rgba(255,255,255,0.04)] hidden md:block"
        onViewportEnter={() => setInView(true)}
        viewport={{ once: true, margin: '-80px' }}
      >
        <svg
          viewBox="0 0 1000 500"
          className="w-full h-full"
          role="img"
          aria-label="Global supply network map — Trilogy Trading routes across Europe, Asia, Americas, North Africa, and Gulf/MENA"
        >
          <defs>
            <filter id="glow-gold" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
              <feColorMatrix in="blur" type="matrix"
                values="1.5 0.8 0 0 0  1.2 0.6 0 0 0  0 0 0 0 0  0 0 0 1.8 0" result="c" />
              <feMerge>
                <feMergeNode in="c" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="glow-hub" x="-120%" y="-120%" width="340%" height="340%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="blur" />
              <feColorMatrix in="blur" type="matrix"
                values="2 0.8 0 0 0  1.5 0.6 0 0 0  0 0 0 0 0  0 0 0 2 0" result="c" />
              <feMerge>
                <feMergeNode in="c" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="glow-route" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <linearGradient id="grad-route" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#d4af37" stopOpacity="0" />
              <stop offset="45%" stopColor="#d4af37" stopOpacity="1" />
              <stop offset="55%" stopColor="#f2c94c" stopOpacity="1" />
              <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
            </linearGradient>

            <radialGradient id="vignette" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="rgba(0,0,0,0)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.78)" />
            </radialGradient>

            <linearGradient id="tint" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(5,13,26,0.35)" />
              <stop offset="100%" stopColor="rgba(2,5,9,0.55)" />
            </linearGradient>
          </defs>

          <image href="/world-map.webp" x="0" y="0" width="1000" height="500" preserveAspectRatio="xMidYMid slice" />
          <rect width="1000" height="500" fill="url(#tint)" />

          {[60, 120, 180, 240, 300, 360, 420].map((y) => (
            <line key={`lat-${y}`} x1="0" y1={y} x2="1000" y2={y}
              stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
          ))}
          {[100, 200, 300, 400, 500, 600, 700, 800, 900].map((x) => (
            <line key={`lon-${x}`} x1={x} y1="0" x2={x} y2="500"
              stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
          ))}
          <line x1="0" y1="250" x2="1000" y2="250"
            stroke="rgba(255,255,255,0.1)" strokeWidth="0.8" strokeDasharray="6 14" />

          {/* Route halos */}
          {REGIONS.map((r) => {
            const mx = (r.cx + HUB.cx) / 2
            const my = (r.cy + HUB.cy) / 2 - 45
            return (
              <motion.path
                key={`halo-${r.id}`}
                d={`M ${r.cx} ${r.cy} Q ${mx} ${my} ${HUB.cx} ${HUB.cy}`}
                fill="none" stroke="#d4af37" strokeWidth="10" strokeLinecap="round"
                initial={{ opacity: 0.06 }}
                animate={{ opacity: hovered === r.id ? 0.22 : 0.06 }}
                transition={{ duration: 0.4 }}
              />
            )
          })}

          {/* Route cores */}
          {REGIONS.map((r, i) => {
            const mx = (r.cx + HUB.cx) / 2
            const my = (r.cy + HUB.cy) / 2 - 45
            return (
              <motion.path
                key={`route-${r.id}`}
                d={`M ${r.cx} ${r.cy} Q ${mx} ${my} ${HUB.cx} ${HUB.cy}`}
                fill="none" stroke="url(#grad-route)"
                strokeWidth="1.4" strokeDasharray="7 11"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={inView ? {
                  pathLength: 1,
                  opacity: hovered === r.id ? 1 : 0.35,
                  strokeDashoffset: [0, -18],
                } : { pathLength: 0, opacity: 0 }}
                transition={{
                  pathLength: { duration: 2.5, delay: i * 0.18, ease: 'easeOut' },
                  opacity: { duration: 0.35 },
                  strokeDashoffset: { duration: 2.8, repeat: Infinity, ease: 'linear' },
                }}
              />
            )
          })}

          {/* Particles */}
          {inView && REGIONS.map((r, i) => {
            const mx = (r.cx + HUB.cx) / 2
            const my = (r.cy + HUB.cy) / 2 - 45
            const dur = 3.2 + i * 0.35
            const pathD = `M ${r.cx} ${r.cy} Q ${mx} ${my} ${HUB.cx} ${HUB.cy}`
            return (
              <g key={`particles-${r.id}`} opacity={hovered === r.id ? 1 : 0.6}>
                <circle r="3.5" fill="#f2c94c" filter="url(#glow-gold)">
                  <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={pathD} begin={`${i * 0.7}s`} />
                </circle>
                <circle r="2" fill="#d4af37" opacity="0.7">
                  <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={pathD} begin={`${i * 0.7 + 0.25}s`} />
                </circle>
                <circle r="1" fill="#d4af37" opacity="0.35">
                  <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={pathD} begin={`${i * 0.7 + 0.45}s`} />
                </circle>
              </g>
            )
          })}

          {/* Hub — Amman */}
          <g>
            {[24, 38, 56].map((r, i) => (
              <motion.circle key={r} cx={HUB.cx} cy={HUB.cy} r={r}
                fill="none" stroke="var(--gold-22)" strokeWidth="0.8"
                initial={{ opacity: 0 }}
                animate={prefersReducedMotion || isTouch ? { opacity: 0.2 } : inView ? { scale: [1, 1.6, 1], opacity: [0.5, 0, 0.5] } : { opacity: 0 }}
                transition={{ duration: 3.5, repeat: Infinity, delay: i * 0.8, ease: 'easeOut' }}
                style={{ transformOrigin: `${HUB.cx}px ${HUB.cy}px` }}
              />
            ))}
            <motion.line
              x1={HUB.cx} y1={HUB.cy} x2={HUB.cx + 54} y2={HUB.cy}
              stroke="rgba(212,175,55,0.5)" strokeWidth="1.2"
              filter="url(#glow-gold)"
              animate={prefersReducedMotion || isTouch ? {} : inView ? { rotate: 360 } : {}}
              transition={prefersReducedMotion || isTouch ? {} : { duration: 5, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: `${HUB.cx}px ${HUB.cy}px` }}
            />
            <circle cx={HUB.cx} cy={HUB.cy} r="14" fill="var(--gold-20)" filter="url(#glow-hub)" />
            <circle cx={HUB.cx} cy={HUB.cy} r="7" fill="#d4af37" />
            <circle cx={HUB.cx} cy={HUB.cy} r="3" fill="white" />
            <text x={HUB.cx} y={HUB.cy - 22}
              textAnchor="middle" fontSize="7"
              fontFamily="'JetBrains Mono', monospace" fontWeight="bold"
              fill="rgba(212,175,55,0.85)" className="uppercase tracking-widest">
              AMMAN · HQ
            </text>
          </g>

          {/* Region nodes */}
          {REGIONS.map((r) => {
            const active = hovered === r.id
            return (
              <g
                key={`node-${r.id}`}
                onMouseEnter={() => setHovered(r.id)}
                onMouseLeave={() => setHovered(null)}
                style={{ cursor: 'pointer' }}
              >
                <circle cx={r.cx} cy={r.cy} r="24" fill="transparent" />
                <motion.circle cx={r.cx} cy={r.cy} r="18"
                  fill="none"
                  stroke="var(--gold-25)"
                  strokeWidth="0.9"
                  animate={prefersReducedMotion
                    ? { opacity: active ? 0.3 : 0.1 }
                    : active
                      ? { scale: [1, 1.7, 1], opacity: [0.6, 0, 0.6] }
                      : { scale: [1, 1.4, 1], opacity: [0.2, 0, 0.2] }}
                  transition={prefersReducedMotion ? {} : { duration: 3, repeat: Infinity, ease: 'easeOut' }}
                  style={{ transformOrigin: `${r.cx}px ${r.cy}px` }}
                />
                <motion.circle cx={r.cx} cy={r.cy} r="10"
                  fill="transparent"
                  stroke={active ? 'rgba(212,175,55,0.95)' : 'var(--gold-30)'}
                  strokeWidth="1.2"
                  animate={{ scale: active ? 1.3 : 1 }}
                  transition={{ duration: 0.28 }}
                />
                <motion.circle cx={r.cx} cy={r.cy} r="5.5"
                  fill={active ? '#f2c94c' : 'rgba(212,175,55,0.5)'}
                  filter={active ? 'url(#glow-gold)' : undefined}
                  animate={{ scale: active ? 1.3 : 1 }}
                  transition={{ duration: 0.28 }}
                />
                <text x={r.cx} y={r.cy - 19}
                  textAnchor="middle" fontSize="7"
                  fontFamily="'JetBrains Mono', monospace" fontWeight="bold"
                  fill={active ? 'rgba(212,175,55,0.95)' : 'rgba(255,255,255,0.3)'}
                  className="uppercase tracking-widest pointer-events-none transition duration-300">
                  {r.label}
                </text>
                {/* Accessible keyboard button overlaid via foreignObject */}
                <foreignObject x={r.cx - 22} y={r.cy - 22} width={44} height={44}>
                  <button
                    style={{ width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                    className="focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-gold-400"
                    aria-label={`View trade route: ${r.label}`}
                    aria-pressed={active}
                    onFocus={() => setHovered(r.id)}
                    onBlur={() => setHovered(null)}
                    onClick={() => setHovered(h => h === r.id ? null : r.id)}
                  />
                </foreignObject>
              </g>
            )
          })}

          {/* On-map tooltip */}
          <AnimatePresence>
            {activeRegion && (() => {
              const tp = tooltipPos(activeRegion)
              const boxH = 36 + activeRegion.products.length * 13
              return (
                <motion.g
                  key={`tip-${activeRegion.id}`}
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  style={{ transformOrigin: `${tp.x}px ${tp.y}px` }}
                  transition={{ duration: 0.2 }}
                >
                  <rect x={tp.x - 78} y={tp.y - 32} width={156} height={boxH + 6}
                    rx="5" fill="rgba(0,0,0,0.5)" transform="translate(2,2)" />
                  <rect x={tp.x - 78} y={tp.y - 32} width={156} height={boxH + 6}
                    rx="5"
                    fill="rgba(4,10,20,0.92)"
                    stroke="var(--gold-40)"
                    strokeWidth="0.8" />
                  <rect x={tp.x - 78} y={tp.y - 32} width={156} height={2.5}
                    rx="2" fill="rgba(212,175,55,0.7)" />
                  <text x={tp.x - 68} y={tp.y - 14}
                    fontSize="8.5" fontFamily="'JetBrains Mono', monospace" fontWeight="bold"
                    fill="rgba(212,175,55,0.95)">
                    {activeRegion.label}
                  </text>
                  <text x={tp.x + 48} y={tp.y - 14}
                    textAnchor="end" fontSize="9"
                    fontFamily="'JetBrains Mono', monospace" fontWeight="bold"
                    fill="rgba(255,255,255,0.85)">
                    {activeRegion.volume}
                  </text>
                  <text x={tp.x + 48} y={tp.y - 3}
                    textAnchor="end" fontSize="5.5"
                    fontFamily="'JetBrains Mono', monospace"
                    fill="rgba(212,175,55,0.45)">
                    {activeRegion.routes} ROUTES
                  </text>
                  <line x1={tp.x - 68} y1={tp.y + 2} x2={tp.x + 68} y2={tp.y + 2}
                    stroke="var(--gold-20)" strokeWidth="0.6" />
                  {activeRegion.products.map((p, pi) => (
                    <text key={p} x={tp.x - 68} y={tp.y + 15 + pi * 13}
                      fontSize="7" fontFamily="'JetBrains Mono', monospace"
                      fill="rgba(255,255,255,0.6)">
                      ▸ {p}
                    </text>
                  ))}
                </motion.g>
              )
            })()}
          </AnimatePresence>

          <rect width="1000" height="500" fill="url(#vignette)" pointerEvents="none" />
          <text x="14" y="16" fontSize="6" fontFamily="'JetBrains Mono', monospace"
            fill="rgba(255,255,255,0.1)">
            TRILOGY TRADING — GLOBAL SUPPLY INTELLIGENCE
          </text>
          <text x="986" y="16" textAnchor="end" fontSize="6"
            fontFamily="'JetBrains Mono', monospace" fill="var(--gold-40)">
            ◉ LIVE
          </text>
          <text x="14" y="492" fontSize="5" fontFamily="'JetBrains Mono', monospace"
            fill="rgba(255,255,255,0.06)">
            NASA BLACK MARBLE — EARTH AT NIGHT
          </text>
        </svg>
      </motion.div>

      {/* ── Mobile region list — shown on mobile only ── */}
      <div className="md:hidden grid grid-cols-2 gap-2 mt-2">
        {REGIONS.map((r) => (
          <div key={r.id} className="flex items-start gap-2 p-3 rounded-xl border border-white/[0.06] bg-navy-900">
            <MapPin size={10} className="text-gold-400/50 mt-0.5 shrink-0" />
            <div>
              <p className="text-[0.6875rem] font-mono font-bold uppercase tracking-[0.2em] text-white/70 mb-1">{r.label}</p>
              <p className="text-xs font-mono font-black text-gold-400">{r.volume}</p>
              <p className="text-[0.6875rem] font-mono text-white/40">{r.routes} {t('supply_map.routes_label')}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Bottom stats strip ── */}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
        {REGIONS.map((r) => {
          const active = hovered === r.id
          return (
            <div
              key={r.id}
              onMouseEnter={() => setHovered(r.id)}
              onMouseLeave={() => setHovered(null)}
              className="border rounded-xl px-3 py-2.5 cursor-pointer transition-colors duration-[250ms] border-white/[0.05] hover:border-gold-500/35 hover:bg-gold-500/[0.06]"
            >
              <div className="text-[0.6875rem] font-mono font-bold uppercase tracking-[0.22em] text-white/55 mb-1.5">
                {r.label}
              </div>
              <div className="text-xs font-mono font-black text-gold-400 leading-none">
                {r.volume}
              </div>
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-[0.6875rem] font-mono text-white/50">{r.products.length} {t('supply_map.commodities')}</span>
                <span className="text-[0.6875rem] font-mono text-gold-500/70">{r.routes} {t('supply_map.routes_label')}</span>
              </div>
              <div className="mt-2 h-[2px] rounded-full bg-white/[0.04] overflow-hidden">
                <motion.div
                  className="h-full w-full origin-left rounded-full bg-gold-400"
                  animate={{ scaleX: active ? 1 : r.routes / 18 }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
