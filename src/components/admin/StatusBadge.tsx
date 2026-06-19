import type { RFQStatus } from '@/services/rfqService'

const CONFIG: Record<RFQStatus, { label: string; classes: string }> = {
  new:         { label: 'New',         classes: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
  quoted:      { label: 'Quoted',      classes: 'bg-gold-500/15 text-gold-300 border-gold-500/30' },
  in_progress: { label: 'In Progress', classes: 'bg-orange-500/15 text-orange-300 border-orange-500/30' },
  closed:      { label: 'Closed',      classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
}

export default function StatusBadge({ status }: { status: RFQStatus }) {
  const { label, classes } = CONFIG[status]
  return (
    <span className={`inline-flex items-center text-[0.6875rem] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${classes}`}>
      {label}
    </span>
  )
}
