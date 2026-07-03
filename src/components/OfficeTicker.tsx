import { useRef } from 'react'
import { m, useInView, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'

const OFFICES = [
  { city: 'AMMAN',   code: 'AMM', statusKey: 'online',  color: 'var(--color-emerald-400)' },
  { city: 'DUBAI',   code: 'DXB', statusKey: 'online',  color: 'var(--color-emerald-400)' },
  { city: 'CAIRO',   code: 'CAI', statusKey: 'active',  color: 'var(--color-emerald-400)' },
  { city: 'RIYADH',  code: 'RUH', statusKey: 'syncing', color: '#e8c84a' },
  { city: 'BAGHDAD', code: 'BGW', statusKey: 'online',  color: 'var(--color-emerald-400)' },
]

export default function OfficeTicker() {
  const { t } = useTranslation()
  const items = [...OFFICES, ...OFFICES, ...OFFICES]
  const tickerRef = useRef<HTMLDivElement>(null)
  const inView = useInView(tickerRef, { once: false })
  const prefersReducedMotion = useReducedMotion()

  return (
    <div ref={tickerRef} className="h-10 bg-navy-900 border-b border-white/[0.04] overflow-hidden flex items-center relative">
      <div className="absolute left-0 w-20 h-full bg-gradient-to-r from-navy-950 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 w-20 h-full bg-gradient-to-l from-navy-950 to-transparent z-10 pointer-events-none" />
      <m.div
        className="flex items-center gap-16 whitespace-nowrap px-8"
        animate={(!prefersReducedMotion && inView) ? { x: ['0%', '-33.33%'] } : {}}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
      >
        {items.map((o, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: o.color, boxShadow: `0 0 6px ${o.color}` }} />
            <span className="text-xs font-black uppercase tracking-[0.35em] text-white/65">{o.city}</span>
            <span className="text-xs font-mono" style={{ color: o.color, opacity: 0.6 }}>{t(`about.ticker_status_${o.statusKey}`)}</span>
            <span className="text-xs font-mono text-white/60">{o.code}</span>
          </div>
        ))}
      </m.div>
    </div>
  )
}
