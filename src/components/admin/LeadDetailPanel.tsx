// src/components/admin/LeadDetailPanel.tsx
import { m, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import type { RFQRecord, RFQStatus } from '@/services/rfqService'
import { updateLeadStatus } from '@/services/rfqService'

const STATUSES: RFQStatus[] = ['new', 'quoted', 'in_progress', 'closed']

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <div>
      <p className="text-[0.6875rem] font-mono uppercase tracking-wider text-white/30 mb-0.5">{label}</p>
      <p className="text-sm text-white/80">{value}</p>
    </div>
  )
}

export default function LeadDetailPanel({ lead, onClose }: { lead: RFQRecord | null; onClose: () => void }) {
  async function handleStatusChange(status: RFQStatus) {
    if (!lead) return
    await updateLeadStatus(lead.id, status)
  }

  return (
    <AnimatePresence>
      {lead && (
        <>
          {/* Backdrop */}
          <m.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-40"
          />
          {/* Panel */}
          <m.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed top-0 right-0 h-full w-full max-w-xl bg-navy-900 border-l border-white/[0.06] z-50 overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06]">
              <div>
                <p className="text-xs font-mono text-white/40 mb-1">Lead ID: {lead.id.slice(0, 8)}…</p>
                <h2 className="text-base font-bold text-white">{lead.full_name ?? '(no name)'}</h2>
                <p className="text-sm text-white/50">{lead.company_name ?? '—'}</p>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Status selector */}
            <div className="px-6 py-4 border-b border-white/[0.06]">
              <p className="text-[0.6875rem] font-mono uppercase tracking-wider text-white/30 mb-3">Status</p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map(s => (
                  <button
                    key={s}
                    onClick={() => void handleStatusChange(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      lead.status === s
                        ? 'bg-gold-500 text-black border-gold-500'
                        : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {s.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Lead details */}
            <div className="px-6 py-5 grid grid-cols-2 gap-4">
              <Field label="Source"        value={lead.source} />
              <Field label="Product"       value={lead.product} />
              <Field label="Quantity"      value={lead.quantity} />
              <Field label="Destination"   value={lead.destination} />
              <Field label="Incoterms"     value={lead.incoterms} />
              <Field label="Payment"       value={lead.payment_notes} />
              <Field label="Timeline"      value={lead.timeline} />
              <Field label="Country"       value={lead.country} />
              <Field label="Email"         value={lead.email} />
              <Field label="Phone"         value={lead.phone_whatsapp} />
            </div>

            {/* Intent summary */}
            {lead.intent_summary && (
              <div className="px-6 pb-5">
                <p className="text-[0.6875rem] font-mono uppercase tracking-wider text-white/30 mb-2">Intent Summary</p>
                <p className="text-sm text-white/65 leading-relaxed bg-white/[0.03] rounded-xl p-4">{lead.intent_summary}</p>
              </div>
            )}

            {/* Transcript */}
            {lead.raw_transcript && (
              <div className="px-6 pb-8">
                <p className="text-[0.6875rem] font-mono uppercase tracking-wider text-white/30 mb-2">Raw Transcript</p>
                <pre className="text-xs text-white/40 leading-relaxed bg-white/[0.02] rounded-xl p-4 overflow-x-auto whitespace-pre-wrap font-mono">
                  {lead.raw_transcript}
                </pre>
              </div>
            )}
          </m.div>
        </>
      )}
    </AnimatePresence>
  )
}
