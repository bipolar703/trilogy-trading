// src/pages/AdminRFQ.tsx
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Helmet } from 'react-helmet-async'
import { m } from 'framer-motion'
import { LogOut, RefreshCw, Search, X, Clock } from 'lucide-react'
import { subscribeToLeads, loadMoreLeads, type RFQRecord, type RFQStatus, type LeadCursor } from '@/services/rfqService'
import StatusBadge from '@/components/admin/StatusBadge'
import LeadDetailPanel from '@/components/admin/LeadDetailPanel'

const STATUS_FILTERS: { key: 'all' | RFQStatus; label: string }[] = [
  { key: 'all',         label: 'All' },
  { key: 'new',         label: 'New' },
  { key: 'quoted',      label: 'Quoted' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'closed',      label: 'Closed' },
]

/* ─── Time ────────────────────────────────────────────────────────────────────
   saved_at is typed `unknown` because it is a Firestore Timestamp at runtime
   and a FieldValue sentinel at write time. Narrow it defensively — one legacy
   document in the collection has no saved_at at all.
   en-GB is deliberate: day-first, so 08/09 is never ambiguous across the desk.
   ──────────────────────────────────────────────────────────────────────────── */
const ABSOLUTE = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
const RELATIVE = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

const MINUTE = 60_000
const HOUR = 3_600_000
const DAY = 86_400_000

function toDate(value: unknown): Date | null {
  if (!value) return null
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value
  if (typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: unknown }).toDate === 'function') {
    const d = (value as { toDate: () => Date }).toDate()
    return Number.isNaN(d.getTime()) ? null : d
  }
  return null
}

function relativeTime(date: Date, now: number): string {
  const diff = date.getTime() - now
  const abs = Math.abs(diff)
  if (abs < MINUTE) return 'just now'
  if (abs < HOUR) return RELATIVE.format(Math.round(diff / MINUTE), 'minute')
  if (abs < DAY) return RELATIVE.format(Math.round(diff / HOUR), 'hour')
  if (abs < 30 * DAY) return RELATIVE.format(Math.round(diff / DAY), 'day')
  if (abs < 365 * DAY) return RELATIVE.format(Math.round(diff / (30 * DAY)), 'month')
  return RELATIVE.format(Math.round(diff / (365 * DAY)), 'year')
}

const SOURCE_LABELS: Record<string, string> = {
  chat: 'Chat',
  voice: 'Voice',
  contact_form: 'Contact form',
  contact_page: 'Contact page',
  datasheet: 'Datasheet request',
}
const formatSource = (s?: string) => (s ? SOURCE_LABELS[s] ?? s.replace(/_/g, ' ') : '—')

export default function AdminRFQ() {
  const navigate = useNavigate()
  const [leads, setLeads] = useState<RFQRecord[]>([])
  const [filter, setFilter] = useState<'all' | RFQStatus>('all')
  const [queryText, setQueryText] = useState('')
  const [selected, setSelected] = useState<RFQRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [authChecked, setAuthChecked] = useState(false)
  const [olderLeads, setOlderLeads] = useState<RFQRecord[]>([])
  const [cursor, setCursor] = useState<LeadCursor | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)

  // Re-render every minute so "2 hours ago" does not go stale on a desk that
  // leaves this page open all day.
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), MINUTE)
    return () => clearInterval(id)
  }, [])

  // Auth guard
  useEffect(() => {
    let mounted = true
    let unsub: (() => void) | undefined
    async function init() {
      // getAuthInstance() guarantees initializeApp() has run. Calling firebase/auth's
      // bare getAuth() here threw app/no-app and killed the gate silently — the page
      // rendered empty and never redirected.
      const [{ onAuthStateChanged, signOut }, { getAuthInstance }] = await Promise.all([
        import('firebase/auth'),
        import('@/lib/firebase'),
      ])
      const auth = await getAuthInstance()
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

  // Real-time leads subscription — top 100, newest first (see rfqService.ts)
  useEffect(() => {
    if (!authChecked) return
    let cancelled = false
    let unsubLeads: (() => void) | undefined
    subscribeToLeads((data, lastDoc) => {
      if (cancelled) return
      setLeads(data)
      setCursor(lastDoc)
      setHasMore(data.length === 100)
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

  async function handleLoadMore() {
    if (!cursor || loadingMore) return
    setLoadingMore(true)
    try {
      const page = await loadMoreLeads(cursor)
      setOlderLeads(prev => [...prev, ...page.leads])
      setCursor(page.lastDoc)
      setHasMore(page.hasMore)
    } finally {
      setLoadingMore(false)
    }
  }

  async function handleSignOut() {
    const [{ signOut }, { getAuthInstance }] = await Promise.all([
      import('firebase/auth'),
      import('@/lib/firebase'),
    ])
    await signOut(await getAuthInstance())
    navigate('/login', { replace: true })
  }

  const allLeads = useMemo(() => [...leads, ...olderLeads], [leads, olderLeads])

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase()
    return allLeads.filter(lead => {
      if (filter !== 'all' && lead.status !== filter) return false
      if (!q) return true
      return [lead.full_name, lead.company_name, lead.product, lead.destination, lead.country, lead.email]
        .some(v => typeof v === 'string' && v.toLowerCase().includes(q))
    })
  }, [allLeads, filter, queryText])

  const counts: Record<string, number> = {}
  allLeads.forEach(l => { counts[l.status] = (counts[l.status] ?? 0) + 1 })

  const newestDate = toDate(allLeads[0]?.saved_at)

  if (!authChecked) return null

  return (
    <div className="min-h-screen bg-navy-950">
      <Helmet><meta name="robots" content="noindex,nofollow" /></Helmet>

      {/* Top bar */}
      <div className="border-b border-white/[0.06] bg-navy-900 px-6 py-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-gold-500 mb-0.5">Trilogy Trading</p>
          <h1 className="text-base font-black text-white">RFQ Pipeline</h1>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          {newestDate && (
            <p className="hidden md:flex items-center gap-1.5 text-xs text-white/60" title={ABSOLUTE.format(newestDate)}>
              <Clock size={12} className="text-gold-500/70" />
              Latest {relativeTime(newestDate, now)}
            </p>
          )}
          {loading && <RefreshCw size={14} className="text-white/50 animate-spin" aria-label="Loading" />}
          <button
            onClick={() => void handleSignOut()}
            className="flex items-center gap-1.5 text-xs text-white/60 hover:text-white transition-colors rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60"
          >
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </div>

      {/* Stats strip */}
      <div className="border-b border-white/[0.04] bg-navy-950 px-6 py-3 flex gap-6">
        {STATUS_FILTERS.filter(f => f.key !== 'all').map(f => (
          <div key={f.key} className="text-center">
            <p className="text-lg font-black text-white font-mono tabular-nums">{counts[f.key] ?? 0}</p>
            <p className="text-[0.6875rem] text-white/55 uppercase tracking-wider">{f.label}</p>
          </div>
        ))}
        <div className="text-center ml-auto">
          <p className="text-lg font-black text-gold-400 font-mono tabular-nums">{allLeads.length}</p>
          <p className="text-[0.6875rem] text-white/55 uppercase tracking-wider">Total</p>
        </div>
      </div>

      {/* Filters + search */}
      <div className="px-6 py-3 border-b border-white/[0.04] flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              aria-pressed={filter === f.key}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 ${
                filter === f.key
                  ? 'bg-gold-500 text-black'
                  : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white/80'
              }`}
            >
              {f.label}
              {f.key !== 'all' && counts[f.key] ? ` (${counts[f.key]})` : ''}
            </button>
          ))}
        </div>

        <div className="relative ml-auto w-full sm:w-64">
          <label htmlFor="rfq-search" className="sr-only">Search leads by name, company, product, or destination</label>
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" />
          <input
            id="rfq-search"
            value={queryText}
            onChange={e => setQueryText(e.target.value)}
            placeholder="Search leads…"
            className="w-full h-9 pl-9 pr-9 rounded-lg bg-white/[0.04] border border-white/[0.08] text-sm text-white placeholder:text-white/50 focus:border-gold-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/20"
          />
          {queryText && (
            <button
              onClick={() => setQueryText('')}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-white/50 hover:text-white rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Lead list */}
      <div className="px-6 py-4">
        <p role="status" aria-live="polite" className="text-xs font-mono text-white/55 mb-3 tabular-nums">
          {filtered.length} of {allLeads.length} {allLeads.length === 1 ? 'lead' : 'leads'}
        </p>

        {loading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-white/[0.03] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-white/70 text-sm mb-1">No leads match this view.</p>
            <p className="text-white/50 text-xs">
              {queryText ? <>Nothing matches &ldquo;{queryText}&rdquo;.</> : 'Try a different status filter.'}
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {filtered.map(lead => {
              const date = toDate(lead.saved_at)
              const isFresh = date ? now - date.getTime() < DAY : false
              return (
                <m.button
                  key={lead.id}
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={() => setSelected(lead)}
                  className="w-full text-left flex items-center gap-4 px-4 py-3 rounded-xl bg-navy-900 border border-white/[0.04] hover:border-gold-500/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60"
                >
                  {/* Freshness marker — under 24h */}
                  <span
                    className={`shrink-0 w-1.5 h-1.5 rounded-full ${isFresh ? 'bg-gold-400' : 'bg-transparent'}`}
                    aria-hidden="true"
                  />

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {lead.full_name ?? '—'}{lead.company_name ? ` · ${lead.company_name}` : ''}
                    </p>
                    <p className="text-xs text-white/60 truncate">
                      {lead.product ?? '—'} · {lead.quantity ?? '—'} · {lead.destination ?? '—'}
                    </p>
                    {/* Time, inline on mobile where the right-hand column is hidden */}
                    <p className="sm:hidden text-xs font-mono text-white/55 mt-1">
                      {date ? relativeTime(date, now) : 'no date'} · {formatSource(lead.source)}
                    </p>
                  </div>

                  <div className="shrink-0 hidden sm:block">
                    <StatusBadge status={lead.status} />
                  </div>

                  <p className="shrink-0 hidden lg:block text-xs font-mono text-white/55 w-24 truncate">
                    {formatSource(lead.source)}
                  </p>

                  {/* Date + time — the point of the whole list */}
                  <div className="shrink-0 hidden sm:block text-right w-32">
                    {date ? (
                      <>
                        <p className="text-xs font-mono text-white/75 tabular-nums">{relativeTime(date, now)}</p>
                        <time
                          dateTime={date.toISOString()}
                          className="block text-[0.6875rem] font-mono text-white/50 tabular-nums"
                        >
                          {ABSOLUTE.format(date)}
                        </time>
                      </>
                    ) : (
                      <p className="text-[0.6875rem] font-mono text-white/50">no date</p>
                    )}
                  </div>
                </m.button>
              )
            })}
          </div>
        )}

        {!loading && hasMore && (
          <div className="pt-4 flex justify-center">
            <button
              onClick={() => void handleLoadMore()}
              disabled={loadingMore}
              className="px-5 py-2.5 rounded-lg text-xs font-bold bg-white/5 text-white/70 hover:bg-white/10 hover:text-white disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60"
            >
              {loadingMore ? 'Loading…' : 'Load 100 more'}
            </button>
          </div>
        )}
      </div>

      <LeadDetailPanel lead={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
