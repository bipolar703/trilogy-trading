import { useRef } from 'react'
import { m, useInView, useReducedMotion } from 'framer-motion'
import { Factory, ShieldCheck, Anchor, Ship, MapPin, Building2 } from 'lucide-react'

const NODES = [
  {
    icon: Factory,
    step: '01',
    label: 'Supplier',
    sub: 'Verified Origin',
    accent: 'var(--color-gold-400)',
    accentFaint: 'var(--gold-07)',
    accentBorder: 'var(--gold-22)',
    accentGlow: 'var(--gold-25)',
  },
  {
    icon: ShieldCheck,
    step: '02',
    label: 'SGS Inspection',
    sub: 'COA Issued',
    accent: 'var(--color-blue-400)',
    accentFaint: 'rgba(96,165,250,0.07)',
    accentBorder: 'rgba(96,165,250,0.22)',
    accentGlow: 'rgba(96,165,250,0.2)',
  },
  {
    icon: Anchor,
    step: '03',
    label: 'Port of Loading',
    sub: 'BL Endorsed',
    accent: 'var(--color-gold-400)',
    accentFaint: 'var(--gold-07)',
    accentBorder: 'var(--gold-22)',
    accentGlow: 'var(--gold-25)',
  },
  {
    icon: Ship,
    step: '04',
    label: 'Ocean Freight',
    sub: 'FCL / Bulk',
    accent: 'var(--color-emerald-400)',
    accentFaint: 'rgba(52,211,153,0.07)',
    accentBorder: 'rgba(52,211,153,0.22)',
    accentGlow: 'rgba(52,211,153,0.2)',
  },
  {
    icon: MapPin,
    step: '05',
    label: 'Destination Port',
    sub: 'MENA Entry',
    accent: 'var(--color-gold-400)',
    accentFaint: 'var(--gold-07)',
    accentBorder: 'var(--gold-22)',
    accentGlow: 'var(--gold-25)',
  },
  {
    icon: Building2,
    step: '06',
    label: 'Buyer',
    sub: 'Final Delivery',
    accent: 'var(--color-violet-400)',
    accentFaint: 'rgba(167,139,250,0.07)',
    accentBorder: 'rgba(167,139,250,0.22)',
    accentGlow: 'rgba(167,139,250,0.2)',
  },
]

const SEGMENT_TAGS = [
  { label: '3–5 days',    above: true  },
  { label: 'COA Ready',   above: false },
  { label: 'Loading',     above: true  },
  { label: '14–21 days',  above: false },
  { label: 'Port Cleared',above: true  },
]

function NodeCard({ node, index, isInView, isActive }: { node: typeof NODES[0]; index: number; isInView: boolean; isActive: boolean }) {
  const Icon = node.icon
  const above = index % 2 === 0
  const prefersReducedMotion = useReducedMotion()

  return (
    <m.div
      className="group flex flex-col items-center relative"
      initial={{ opacity: 0, y: above ? 28 : -28 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: 0.2 + index * 0.13, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Label block — above */}
      {above && (
        <div className="mb-3 text-center min-w-[90px]">
          <p className="text-xs font-black uppercase tracking-[0.28em] mb-[3px] whitespace-nowrap text-white/70 group-hover:text-white/90 transition-colors duration-300">
            {node.label}
          </p>
          <p className="text-[0.6875rem] font-mono uppercase tracking-[0.18em] whitespace-nowrap transition-colors duration-300" style={{ color: node.accent, opacity: 0.6 }}>
            {node.sub}
          </p>
        </div>
      )}

      {/* Vertical stem top */}
      <div className="w-px" style={{ height: 32, background: `linear-gradient(${above ? 'to bottom' : 'to top'}, ${node.accentBorder}, transparent)` }} />

      {/* Icon node */}
      <div className="relative my-0.5">
        {/* Outermost ambient ring */}
        <div
          className="absolute rounded-full transition duration-500 group-hover:opacity-100"
          style={{ inset: -10, border: `1px solid ${node.accent}20`, borderRadius: '50%' }}
        />
        {/* Static outer ring */}
        <div
          className="absolute rounded-full"
          style={{ inset: -6, border: `1px solid ${node.accentBorder}`, borderRadius: '50%' }}
        />

        {/* Ping ring 1 */}
        <m.div
          className="absolute rounded-full border"
          style={{ inset: -8, borderColor: node.accent, opacity: 0, borderRadius: '50%' }}
          animate={prefersReducedMotion ? {} : isActive ? { opacity: [0, 0.25, 0], scale: [0.85, 1.4, 0.85] } : {}}
          transition={{ duration: 2.8, repeat: Infinity, delay: 1.2 + index * 0.45, ease: 'easeInOut' }}
        />
        {/* Ping ring 2 — staggered */}
        <m.div
          className="absolute rounded-full border"
          style={{ inset: -8, borderColor: node.accent, opacity: 0, borderRadius: '50%' }}
          animate={prefersReducedMotion ? {} : isActive ? { opacity: [0, 0.15, 0], scale: [0.85, 1.6, 0.85] } : {}}
          transition={{ duration: 2.8, repeat: Infinity, delay: 1.8 + index * 0.45, ease: 'easeInOut' }}
        />

        {/* Node circle */}
        <div
          className="relative w-[64px] h-[64px] rounded-full flex items-center justify-center transition duration-400 group-hover:scale-105"
          style={{
            background: node.accentFaint,
            border: `1px solid ${node.accentBorder}`,
            boxShadow: `0 0 32px ${node.accentGlow}, inset 0 1px 0 rgba(255,255,255,0.05)`,
          }}
        >
          <Icon size={22} style={{ color: node.accent, opacity: 0.9 }} />
        </div>

        {/* Step badge */}
        <div
          className="absolute -top-1.5 -right-1.5 w-[22px] h-[22px] rounded-full flex items-center justify-center text-[0.6875rem] font-black font-mono z-10"
          style={{
            background: 'var(--color-navy-950)',
            border: `1px solid ${node.accentBorder}`,
            color: node.accent,
            boxShadow: `0 0 8px ${node.accentGlow}`,
          }}
        >
          {node.step}
        </div>
      </div>

      {/* Vertical stem bottom */}
      <div className="w-px" style={{ height: 32, background: `linear-gradient(${above ? 'to top' : 'to bottom'}, ${node.accentBorder}, transparent)` }} />

      {/* Label block — below */}
      {!above && (
        <div className="mt-3 text-center min-w-[90px]">
          <p className="text-xs font-black uppercase tracking-[0.28em] mb-[3px] whitespace-nowrap text-white/70 group-hover:text-white/90 transition-colors duration-300">
            {node.label}
          </p>
          <p className="text-[0.6875rem] font-mono uppercase tracking-[0.18em] whitespace-nowrap transition-colors duration-300" style={{ color: node.accent, opacity: 0.6 }}>
            {node.sub}
          </p>
        </div>
      )}
    </m.div>
  )
}

export default function LogisticsPath() {
  const containerRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(containerRef, { once: true, margin: '-80px' })
  // Live (non-once) check so the infinite traveling-dot / ping / progress loops
  // pause when the panel scrolls off-screen. Entrance reveals stay on isInView.
  const isActive = useInView(containerRef, { margin: '-80px' })
  const prefersReducedMotion = useReducedMotion()

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Outer panel */}
      <div className="relative rounded-3xl border border-white/[0.04] bg-navy-950 overflow-hidden">

        {/* Scan line texture */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.6]"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 30px, rgba(255,255,255,0.012) 30px, rgba(255,255,255,0.012) 31px)',
          }}
        />

        {/* Dot grid */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, var(--gold-04) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
          }}
        />

        {/* Corner brackets */}
        {[
          'top-3 left-3 border-t border-l',
          'top-3 right-3 border-t border-r',
          'bottom-3 left-3 border-b border-l',
          'bottom-3 right-3 border-b border-r',
        ].map((cls, i) => (
          <div key={i} className={`absolute w-4 h-4 ${cls}`} style={{ borderColor: 'var(--gold-15)' }} />
        ))}

        {/* ── Header ────────────────────────────────────────────── */}
        <div className="relative flex items-center justify-between px-8 pt-7 pb-5 border-b border-white/[0.04]">
          <div>
            <span className="block text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/70 mb-1.5">
              Supply Chain Intelligence
            </span>
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white/70">
              End-to-End Trade Execution
            </h3>
          </div>

          {/* Status chips */}
          <div className="flex items-center gap-3">
            {['FOB · CIF · CFR', 'SGS · BV', 'ISO 9001'].map((chip) => (
              <div
                key={chip}
                className="px-3 py-1 rounded-lg border border-white/[0.07] bg-white/[0.02] text-[0.6875rem] font-black uppercase tracking-[0.2em] text-white/55"
              >
                {chip}
              </div>
            ))}
            <div className="flex items-center gap-2 pl-4 border-l border-white/[0.06]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_var(--emerald-glow)] animate-pulse" />
              <span className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-emerald-400/60">All Channels Active</span>
            </div>
          </div>
        </div>

        {/* ── Rail + Nodes ───────────────────────────────────────── */}
        <div className="relative">
          {/* Right-edge fade cues that the rail scrolls horizontally on narrow screens */}
          <div aria-hidden="true" className="md:hidden pointer-events-none absolute right-0 top-0 bottom-0 w-12 z-20 bg-gradient-to-l from-navy-950 to-transparent" />
          <div className="relative overflow-x-auto">
          <div className="relative min-w-[900px] px-14 py-8">

            {/* Horizontal rail */}
            <div className="absolute left-14 right-14" style={{ top: '50%', transform: 'translateY(-50%)' }}>
              {/* Base rail */}
              <div className="h-[2px] w-full bg-white/[0.03] rounded-full" />

              {/* Animated fill */}
              <m.div
                className="absolute left-0 top-0 h-[2px] origin-left rounded-full"
                style={{
                  background: 'linear-gradient(90deg, var(--gold-10) 0%, var(--gold-60) 50%, rgba(167,139,250,0.6) 100%)',
                  width: '100%',
                }}
                initial={{ scaleX: 0 }}
                animate={isInView ? { scaleX: 1 } : {}}
                transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
              />

              {/* Primary traveling gold dot — travel via transform (x%) on a full-width
                  wrapper so it stays compositor-only; the dot itself is centered on the
                  travel point with negative margins (half of w-4 / h-4 = 8px). */}
              {isActive && !prefersReducedMotion && (
                <m.div
                  className="absolute inset-0"
                  style={{ willChange: 'transform' }}
                  initial={{ x: '0%' }}
                  animate={{ x: ['0%', '100%'] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'linear', delay: 2 }}
                >
                  <div
                    className="absolute top-1/2 -mt-2 -ml-2 w-4 h-4 rounded-full"
                    style={{
                      background: 'radial-gradient(circle, var(--color-gold-400) 10%, var(--gold-30) 60%, transparent 100%)',
                      boxShadow: '0 0 20px 8px var(--gold-50)',
                    }}
                  />
                </m.div>
              )}

              {/* Secondary slower blue/purple data-packet dot (half of w-2.5 / h-2.5 = 5px) */}
              {isActive && !prefersReducedMotion && (
                <m.div
                  className="absolute inset-0"
                  style={{ willChange: 'transform' }}
                  initial={{ x: '0%' }}
                  animate={{ x: ['0%', '100%'] }}
                  transition={{ duration: 8, repeat: Infinity, ease: 'linear', delay: 4 }}
                >
                  <div
                    className="absolute top-1/2 -mt-[5px] -ml-[5px] w-2.5 h-2.5 rounded-full"
                    style={{
                      background: 'radial-gradient(circle, var(--color-violet-400) 10%, rgba(167,139,250,0.3) 60%, transparent 100%)',
                      boxShadow: '0 0 12px 4px rgba(167,139,250,0.4)',
                    }}
                  />
                </m.div>
              )}

              {/* Segment tags */}
              {SEGMENT_TAGS.map((tag, i) => {
                const pct = ((i + 1) / NODES.length) * 100
                return (
                  <m.div
                    key={i}
                    className="absolute"
                    style={{
                      left: `${pct}%`,
                      transform: 'translateX(-50%)',
                      top: tag.above ? -28 : 10,
                    }}
                    initial={{ opacity: 0 }}
                    animate={isInView ? { opacity: 1 } : {}}
                    transition={{ delay: 1.2 + i * 0.15, duration: 0.6 }}
                  >
                    <span
                      className="text-[0.6875rem] font-mono whitespace-nowrap px-2 py-0.5 rounded-md"
                      style={{
                        color: 'rgba(255,255,255,0.55)',
                        background: 'var(--color-navy-900)',
                        border: '1px solid rgba(255,255,255,0.06)',
                      }}
                    >
                      {tag.label}
                    </span>
                  </m.div>
                )
              })}
            </div>

            {/* Nodes */}
            <div className="relative flex items-center justify-between">
              {NODES.map((node, i) => (
                <NodeCard key={i} node={node} index={i} isInView={isInView} isActive={isActive} />
              ))}
            </div>
          </div>
          </div>
          <p aria-hidden="true" className="md:hidden text-center text-[0.6875rem] font-mono uppercase tracking-[0.25em] text-white/45 pb-3">
            Swipe to follow the route →
          </p>
        </div>

        {/* ── Bottom progress bar ────────────────────────────────── */}
        <div className="relative px-8 pb-5 pt-2 border-t border-white/[0.03]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[0.6875rem] font-mono text-white/50 uppercase tracking-[0.25em]">Transaction Processing</span>
            <span className="text-[0.6875rem] font-mono text-white/55 uppercase tracking-[0.2em]">Avg. Lead Time 14–45 Days</span>
          </div>
          <div className="h-px w-full bg-white/[0.04] rounded-full overflow-hidden relative">
            <m.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                background: 'linear-gradient(90deg, transparent, var(--gold-60), var(--gold-20), transparent)',
                width: '40%',
                willChange: 'transform',
              }}
              animate={prefersReducedMotion ? { x: '130%' } : isActive ? { x: ['-40%', '300%'] } : { x: '-40%' }}
              transition={prefersReducedMotion ? {} : { duration: 3, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
