// src/pages/AdminRFQ.tsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { m } from 'framer-motion'
import { LogOut, RefreshCw } from 'lucide-react'
import { subscribeToLeads, type RFQRecord, type RFQStatus } from '@/services/rfqService'
import StatusBadge from '@/components/admin/StatusBadge'
import LeadDetailPanel from '@/components/admin/LeadDetailPanel'

const STATUS_FILTERS: { key: 'all' | RFQStatus; label: string }[] = [
  { key: 'all',         label: 'All' },
  { key: 'new',         label: 'New' },
  { key: 'quoted',      label: 'Quoted' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'closed',      label: 'Closed' },
]

export default function AdminRFQ() {
  const navigate = useNavigate()
  const [leads, setLeads] = useState<RFQRecord[]>([])
  const [filter, setFilter] = useState<'all' | RFQStatus>('all')
  const [selected, setSelected] = useState<RFQRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [authChecked, setAuthChecked] = useState(false)

  // Auth guard
  useEffect(() => {
    let mounted = true
    let unsub: (() => void) | undefined
    async function init() {
      const [{ getAuth, onAuthStateChanged, signOut }] = await Promise.all([import('firebase/auth')])
      const auth = getAuth()
      unsub = onAuthStateChanged(auth, async (user) => {
        if (!mounted) return
        if (!user) {
          navigate('/login', { replace: true })
          return
        }
        const tokenResult = await user.getIdTokenResult()
        if (!mounted) return
        if (!tokenResult.claims['admin']) {
          await signOut(auth)
          navigate('/login', { replace: true })
          return
        }
        setAuthChecked(true)
      })
    }
    void init()
    return () => {
      mounted = false
      unsub?.()
    }
  }, [navigate])

  // Real-time leads subscription
  useEffect(() => {
    if (!authChecked) return
    let cancelled = false
    let unsubLeads: (() => void) | undefined
    subscribeToLeads((data) => {
      if (cancelled) return
      setLeads(data)
      setLoading(false)
    }).then(fn => {
      if (cancelled) fn()
      else unsubLeads = fn
    })
    return () => {
      cancelled = true
      unsubLeads?.()
    }
  }, [authChecked])

  async function handleSignOut() {
    const [{ getAuth, signOut }] = await Promise.all([import('firebase/auth')])
    await signOut(getAuth())
    navigate('/login', { replace: true })
  }

  const filtered = filter === 'all' ? leads : leads.filter(l => l.status === filter)

  const counts: Record<string, number> = {}
  leads.forEach(l => { counts[l.status] = (counts[l.status] ?? 0) + 1 })

  if (!authChecked) return null

  return (
    <div className="min-h-screen bg-navy-950">
      <Helmet><meta name="robots" content="noindex,nofollow" /></Helmet>
      {/* Top bar */}
      <div className="border-b border-white/[0.06] bg-navy-900 px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-[0.6875rem] font-mono uppercase tracking-[0.3em] text-gold-500 mb-0.5">Trilogy Trading</p>
          <h1 className="text-base font-black text-white">RFQ Pipeline</h1>
        </div>
        <div className="flex items-center gap-3">
          {loading && <RefreshCw size={14} className="text-white/30 animate-spin" />}
          <button onClick={() => void handleSignOut()} className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-colors">
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </div>

      {/* Stats strip */}
      <div className="border-b border-white/[0.04] bg-navy-950 px-6 py-3 flex gap-6">
        {STATUS_FILTERS.filter(f => f.key !== 'all').map(f => (
          <div key={f.key} className="text-center">
            <p className="text-lg font-black text-white font-mono">{counts[f.key] ?? 0}</p>
            <p className="text-[0.625rem] text-white/30 uppercase tracking-wider">{f.label}</p>
          </div>
        ))}
        <div className="text-center ml-auto">
          <p className="text-lg font-black text-gold-400 font-mono">{leads.length}</p>
          <p className="text-[0.625rem] text-white/30 uppercase tracking-wider">Total</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="px-6 py-3 flex gap-2 border-b border-white/[0.04]">
        {STATUS_FILTERS.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filter === f.key
                ? 'bg-gold-500 text-black'
                : 'bg-white/5 text-white/50 hover:bg-white/10'
            }`}
          >
            {f.label}
            {f.key !== 'all' && counts[f.key] ? ` (${counts[f.key]})` : ''}
          </button>
        ))}
      </div>

      {/* Lead table */}
      <div className="px-6 py-4">
        {loading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 bg-white/[0.03] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-white/30 text-sm py-12 text-center">No leads in this status.</p>
        ) : (
          <div className="space-y-1">
            {filtered.map(lead => (
              <m.div
                key={lead.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={() => setSelected(lead)}
                className="flex items-center gap-4 px-4 py-3 rounded-xl bg-navy-900 border border-white/[0.04] hover:border-gold-500/20 cursor-pointer transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {lead.full_name ?? '—'}{lead.company_name ? ` · ${lead.company_name}` : ''}
                  </p>
                  <p className="text-xs text-white/35 truncate">
                    {lead.product ?? '—'} · {lead.quantity ?? '—'} · {lead.destination ?? '—'}
                  </p>
                </div>
                <div className="shrink-0 hidden sm:block">
                  <StatusBadge status={lead.status} />
                </div>
                <p className="shrink-0 text-[0.625rem] font-mono text-white/25">
                  {lead.source}
                </p>
              </m.div>
            ))}
          </div>
        )}
      </div>

      <LeadDetailPanel lead={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
