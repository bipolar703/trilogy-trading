# RFQ Admin Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an internal `/admin/rfqs` dashboard that reads the `leads` Firestore collection (already populated by `leadsService.ts`) and lets the Trilogy team manage inbound RFQs through a pipeline: **New → Quoted → In Progress → Closed**.

**Architecture:** A protected React page reads `leads` from Firestore in real-time using `onSnapshot`. A new `rfqService.ts` handles status updates. The page renders a simple table with status badges and a slide-over detail panel. Firebase Auth protects the route — only authenticated users reach the dashboard (Login page already exists at `/login`).

**Tech Stack:** React 18, TypeScript, framer-motion (`m` alias), Tailwind CSS (navy/gold tokens), Firebase Firestore (real-time `onSnapshot`), Firebase Auth, existing `src/lib/firebase.ts`, existing `LeadRecord` type from `src/services/leadsService.ts`.

## Global Constraints

- All components use `m` imported from `framer-motion` (NOT `motion`)
- Tailwind custom colors: `navy-850`, `navy-900`, `navy-950`, `gold-400`, `gold-500`
- Firebase imports are always dynamic/lazy to keep the critical path clean
- No new npm packages
- The route `/admin/rfqs` must redirect unauthenticated users to `/login`
- Do not modify the `leads` Firestore collection schema — only add a `status` field and `status_updated_at` field to existing documents

---

### Task 1: rfqService — Firestore status updates

**Files:**
- Create: `src/services/rfqService.ts`

**Interfaces:**
- Produces:
  ```ts
  export type RFQStatus = 'new' | 'quoted' | 'in_progress' | 'closed'
  export interface RFQRecord extends LeadRecord { id: string; status: RFQStatus; status_updated_at?: unknown }
  export async function subscribeToLeads(cb: (leads: RFQRecord[]) => void): Promise<() => void>
  export async function updateLeadStatus(id: string, status: RFQStatus): Promise<void>
  ```

- [ ] **Step 1: Create the service**

```ts
// src/services/rfqService.ts
import type { LeadRecord } from './leadsService'

export type RFQStatus = 'new' | 'quoted' | 'in_progress' | 'closed'

export interface RFQRecord extends LeadRecord {
  id: string
  status: RFQStatus
  status_updated_at?: unknown
}

/**
 * Subscribe to all leads in real-time, ordered by saved_at desc.
 * Returns an unsubscribe function — call it on component unmount.
 */
export async function subscribeToLeads(
  callback: (leads: RFQRecord[]) => void
): Promise<() => void> {
  const [{ collection, onSnapshot, orderBy, query }, { db }] = await Promise.all([
    import('firebase/firestore'),
    import('@/lib/firebase'),
  ])

  const q = query(collection(db, 'leads'), orderBy('saved_at', 'desc'))

  const unsub = onSnapshot(q, (snap) => {
    const leads: RFQRecord[] = snap.docs.map((doc) => ({
      ...(doc.data() as LeadRecord),
      id: doc.id,
      status: (doc.data().status as RFQStatus) ?? 'new',
      status_updated_at: doc.data().status_updated_at ?? null,
    }))
    callback(leads)
  })

  return unsub
}

/**
 * Update the status of a lead document.
 */
export async function updateLeadStatus(id: string, status: RFQStatus): Promise<void> {
  const [{ doc, updateDoc, serverTimestamp }, { db }] = await Promise.all([
    import('firebase/firestore'),
    import('@/lib/firebase'),
  ])

  await updateDoc(doc(db, 'leads', id), {
    status,
    status_updated_at: serverTimestamp(),
  })
}
```

- [ ] **Step 2: Compile check**

```bash
npx tsc --noEmit
```
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add src/services/rfqService.ts
git commit -m "feat: add rfqService for lead status management"
```

---

### Task 2: StatusBadge component

**Files:**
- Create: `src/components/admin/StatusBadge.tsx`

**Interfaces:**
- Consumes: `RFQStatus` from `src/services/rfqService.ts`
- Produces: `export default function StatusBadge(props: { status: RFQStatus })` consumed by Tasks 3 and 4

- [ ] **Step 1: Create the component**

```tsx
// src/components/admin/StatusBadge.tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/admin/StatusBadge.tsx
git commit -m "feat: add StatusBadge component for RFQ pipeline"
```

---

### Task 3: LeadDetailPanel component

**Files:**
- Create: `src/components/admin/LeadDetailPanel.tsx`

**Interfaces:**
- Consumes: `RFQRecord`, `RFQStatus`, `updateLeadStatus` from `src/services/rfqService.ts`
- Consumes: `StatusBadge` from Task 2
- Produces: `export default function LeadDetailPanel(props: { lead: RFQRecord | null; onClose: () => void })` consumed by Task 4

- [ ] **Step 1: Create the component**

```tsx
// src/components/admin/LeadDetailPanel.tsx
import { m, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import type { RFQRecord, RFQStatus } from '@/services/rfqService'
import { updateLeadStatus } from '@/services/rfqService'
import StatusBadge from './StatusBadge'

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
```

- [ ] **Step 2: Compile check**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/components/admin/LeadDetailPanel.tsx
git commit -m "feat: add LeadDetailPanel slide-over for RFQ admin"
```

---

### Task 4: AdminRFQ page

**Files:**
- Create: `src/pages/AdminRFQ.tsx`

**Interfaces:**
- Consumes: `subscribeToLeads`, `RFQRecord`, `RFQStatus` from `src/services/rfqService.ts`
- Consumes: `StatusBadge` from Task 2
- Consumes: `LeadDetailPanel` from Task 3

- [ ] **Step 1: Create the page**

```tsx
// src/pages/AdminRFQ.tsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
    let unsub: (() => void) | undefined
    async function init() {
      const [{ getAuth, onAuthStateChanged }] = await Promise.all([import('firebase/auth')])
      const auth = getAuth()
      unsub = onAuthStateChanged(auth, (user) => {
        if (!user) {
          navigate('/login', { replace: true })
        } else {
          setAuthChecked(true)
        }
      })
    }
    void init()
    return () => { unsub?.() }
  }, [navigate])

  // Real-time leads subscription
  useEffect(() => {
    if (!authChecked) return
    let unsubLeads: (() => void) | undefined
    subscribeToLeads((data) => {
      setLeads(data)
      setLoading(false)
    }).then(fn => { unsubLeads = fn })
    return () => { unsubLeads?.() }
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
```

- [ ] **Step 2: Compile check**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/pages/AdminRFQ.tsx
git commit -m "feat: add AdminRFQ pipeline dashboard"
```

---

### Task 5: Wire route into App.tsx

**Files:**
- Modify: `src/App.tsx` — add `/admin/rfqs` lazy route

- [ ] **Step 1: Add lazy import**

After the existing lazy imports block:
```tsx
const AdminRFQ = lazy(() => import('./pages/AdminRFQ'))
```

- [ ] **Step 2: Add route**

Inside the Routes block, add (after the `/login` route):
```tsx
<Route path="/admin/rfqs" element={<Suspense fallback={<PageSpinner />}><AdminRFQ /></Suspense>} />
```

- [ ] **Step 3: Compile and commit**

```bash
npx tsc --noEmit
git add src/App.tsx
git commit -m "feat: wire /admin/rfqs route"
```

---

### Task 6: Manual verification

- [ ] `npm run dev` and navigate to `http://localhost:5173/admin/rfqs`
- [ ] Confirm redirect to `/login` when not authenticated
- [ ] Sign in with the admin Firebase user
- [ ] Confirm redirect back to `/admin/rfqs` after login
- [ ] Confirm lead list renders (will be empty if no leads submitted yet — submit a test via `/contact`)
- [ ] Submit a test RFQ via `/contact` — confirm it appears in the admin within seconds (real-time)
- [ ] Click a lead row — confirm the detail panel slides in from the right
- [ ] Change status (e.g. New → Quoted) — confirm the badge updates immediately
- [ ] Sign out — confirm redirect to `/login`

- [ ] **Final commit**

```bash
git add -u
git commit -m "feat(admin): complete RFQ pipeline dashboard"
```
