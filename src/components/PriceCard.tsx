import { m } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export interface PriceCardProps {
  label: string
  proxy: string       // "Relates to: Urea / Fertilizers"
  value: string
  unit: string
  date: string
  change?: number
  isMock?: boolean
  loading?: boolean
}

export default function PriceCard({ label, proxy, value, unit, date, change = 0, isMock, loading }: PriceCardProps) {
  const up   = change > 0
  const down = change < 0

  return (
    <m.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative bg-navy-900 border border-white/[0.06] rounded-2xl p-5 flex flex-col gap-3 hover:border-gold-500/30 transition-colors duration-300"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/40 mb-0.5">
            {label}
          </p>
          <p className="text-[0.6875rem] text-white/30 font-light">{proxy}</p>
        </div>
        {isMock && (
          <span className="shrink-0 text-[0.625rem] font-mono uppercase tracking-wider text-white/30 border border-white/10 rounded px-1.5 py-0.5">
            indicative
          </span>
        )}
      </div>

      {/* Price */}
      {loading ? (
        <div className="h-8 w-24 bg-white/5 rounded animate-pulse" />
      ) : (
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black text-white font-mono tracking-tight">
            {value}
          </span>
          <span className="text-xs text-white/40 font-mono">{unit}</span>
        </div>
      )}

      {/* Change */}
      <div className="flex items-center justify-between">
        <div className={`flex items-center gap-1 text-xs font-mono font-bold ${up ? 'text-emerald-400' : down ? 'text-red-400' : 'text-white/40'}`}>
          {up ? <TrendingUp size={13} /> : down ? <TrendingDown size={13} /> : <Minus size={13} />}
          {change !== 0 ? `${up ? '+' : ''}${change.toFixed(2)}%` : '—'}
        </div>
        <span className="text-[0.625rem] font-mono text-white/25">{date}</span>
      </div>
    </m.div>
  )
}
