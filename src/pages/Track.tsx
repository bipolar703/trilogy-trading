import { useState, useEffect, useRef } from 'react'
import { m, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Search, Package, Ship, Truck, CheckCircle2, Clock, MapPin, ArrowRight, FileText, Loader2, X, MessageCircle, Mail } from 'lucide-react'
import { doc, getDoc } from 'firebase/firestore'
import { db, initAppCheck } from '@/lib/firebase'
import { trackEvent, EVENTS } from '@/lib/analytics'
import { useTranslation } from 'react-i18next'
import AnimatedHeader from '@/components/AnimatedHeader'
import PageTransition from '@/components/PageTransition'
import SEO from '@/components/SEO'
import { SITE } from '@/data/siteData'

// ─── Types ─────────────────────────────────────────────────────────────────────
interface ShipmentStage {
  label: string
  date: string
  done: boolean
  /** Commercially sensitive free text (names banks, LC terms). Not served publicly — see below. */
  detail?: string
}

// Shipment documents are readable by anyone who knows the tracking ref
// (firestore.rules: `allow get: if true`), and refs are sequential, so the
// collection is effectively enumerable. Commercially sensitive fields — bill
// of lading number, contracted tonnage, vessel name, and the free-text stage
// details — therefore live in the admin-only `shipments/{ref}/private/detail`
// subcollection, which no client rule grants read access to.
//
// They stay declared here, optional, because documents seeded before the
// redaction migration still carry them inline. Nothing renders them.
interface Shipment {
  ref: string
  product: string
  origin: string
  destination: string
  incoterm: string
  status: string
  eta: string
  stages: ShipmentStage[]
  transportMode: 'sea' | 'land'
  lat?: number
  lng?: number
  /** @deprecated Moved to the private subcollection. Present only on unmigrated docs. */
  quantity?: string
  /** @deprecated Moved to the private subcollection. Present only on unmigrated docs. */
  vessel?: string
  /** @deprecated Moved to the private subcollection. Present only on unmigrated docs. */
  bl?: string
}

// ─── Component ─────────────────────────────────────────────────────────────────
export default function Track() {
  const { t } = useTranslation()
  const shouldReduceMotion = useReducedMotion()
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<Shipment | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [docModalOpen, setDocModalOpen] = useState(false)
  const modalRef = useRef<HTMLDivElement>(null)
  const lastFocusedRef = useRef<HTMLElement | null>(null)

  // Accessible dialog: move focus in, trap Tab, Escape to close, restore focus out.
  useEffect(() => {
    if (!docModalOpen) return
    lastFocusedRef.current = document.activeElement as HTMLElement
    const modal = modalRef.current
    const focusable = modal
      ? Array.from(modal.querySelectorAll<HTMLElement>('a[href], button, [tabindex]:not([tabindex="-1"])'))
      : []
    focusable[0]?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setDocModalOpen(false); return }
      if (e.key !== 'Tab' || !focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus() }
      } else if (document.activeElement === last) {
        e.preventDefault(); first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      lastFocusedRef.current?.focus()
    }
  }, [docModalOpen])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    const ref = query.trim().toUpperCase()
    if (!ref) return

    setLoading(true)
    setResult(null)
    setNotFound(false)
    setError(false)

    trackEvent(EVENTS.SHIPMENT_LOOKUP, { method: 'tracking_number' })

    try {
      initAppCheck()
      const docSnap = await getDoc(doc(db, 'shipments', ref))
      if (docSnap.exists()) {
        setResult(docSnap.data() as Shipment)
      } else {
        setNotFound(true)
      }
    } catch (err) {
      console.error('[Track] Firestore error:', err)
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageTransition>
      <div>
        <SEO title="Track Shipment" description="Track your Trilogy Trading shipment status in real time." path="/track" />
        <AnimatedHeader
          badge={t('track.badge')}
          title={<><span className="text-white">{t('track.title1')} </span><span className="text-gold-400">{t('track.title2')}</span></>}
          subtitle={t('track.subtitle')}
          minHeight="360px"
        >
          <form onSubmit={handleSearch} className="max-w-lg mx-auto">
            <div className="relative group">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55 group-focus-within:text-gold-500 transition-colors" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="e.g. TRL-2026-001"
                className="w-full bg-navy-850/60 border border-white/10 rounded-2xl pl-12 pr-32 py-5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-gold-500/50 focus-visible:ring-2 focus-visible:ring-gold-500/50 transition tracking-wider uppercase"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2.5 rounded-xl bg-gold-500 text-black text-xs font-black uppercase tracking-widest hover:bg-gold-400 transition-colors disabled:opacity-60 flex items-center gap-1.5"
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : null}
                {t('track.button')}
              </button>
            </div>
            <p className="text-center text-xs text-white/50 font-black uppercase tracking-widest mt-3">
              {t('track.helper')}
            </p>
          </form>
        </AnimatedHeader>

        <main className="max-w-4xl mx-auto px-6 py-24">
          <AnimatePresence mode="wait">

            {/* Loading */}
            {loading && (
              <m.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-center py-20 space-y-4">
                <Loader2 size={40} className="mx-auto text-gold-500 animate-spin" />
                <p className="text-white/55 text-sm font-light uppercase tracking-widest">{t('track.loading')}</p>
              </m.div>
            )}

            {/* Firebase error */}
            {error && !loading && (
              <m.div key="error" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="text-center py-20">
                <Package size={48} className="mx-auto text-red-500/40 mb-6" />
                <h3 className="text-xl font-bold text-white mb-2">{t('track.error_title')}</h3>
                <p className="text-white/55 mb-8">{t('track.error_desc')}</p>
                <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gold-500 text-black font-black text-xs uppercase tracking-widest hover:bg-gold-400 transition-colors">
                  {t('track.contact_cta')} <ArrowRight size={14} />
                </Link>
              </m.div>
            )}

            {/* Not found */}
            {notFound && !result && !loading && (
              <m.div key="notfound" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="text-center py-20">
                <Package size={48} aria-hidden="true" className="mx-auto text-white/25 mb-6" />
                <h3 className="text-xl font-bold text-white mb-2">{t('track.not_found_title')}</h3>
                <p className="text-white/55 mb-2">{t('track.not_found_desc', { ref: query.toUpperCase() })}</p>
                <p className="text-white/50 text-sm mb-8">{t('track.not_found_hint')}</p>
                <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gold-500 text-black font-black text-xs uppercase tracking-widest hover:bg-gold-400 transition-colors">
                  {t('track.contact_cta')} <ArrowRight size={14} />
                </Link>
              </m.div>
            )}

            {/* Result */}
            {result && !loading && (
              <m.div key={result.ref} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-8">

                {/* Live Visualization */}
                <div className="relative p-8 rounded-[2.5rem] bg-navy-850/80 border border-gold-500/10 overflow-hidden group/viz shadow-2xl">
                  <div className="absolute inset-0 bg-gold-500/[0.02] pointer-events-none" />
                  <div className="hidden md:block absolute -top-24 -right-24 w-64 h-64 bg-gold-500/10 rounded-full blur-[80px] pointer-events-none" />

                  <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 md:gap-16 lg:gap-24">
                    {/* Origin */}
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/55 mb-3 shadow-inner">
                        <MapPin size={24} />
                      </div>
                      <span className="text-xs font-black uppercase tracking-[0.2em] text-white/55 text-center">{result.origin}</span>
                    </div>

                    {/* Animated path */}
                    <div className="flex-1 w-full relative py-8">
                      <div className="h-px w-full bg-gradient-to-r from-white/5 via-white/20 to-white/5 relative">
                        <m.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 2, ease: 'easeInOut' }}
                          className="absolute inset-0 origin-left bg-gold-500 shadow-[0_0_15px_var(--gold-40)]"
                        />
                        {/* Travel is driven by a transform (x%) on a full-width wrapper:
                            a percentage translate resolves against the wrapper's own
                            (full-line) width, so x:70% lands at 70% of the track — the same
                            spot the old `left:70%` reached, but compositor-only with zero
                            per-frame layout. The marker is centered on the travel point with
                            negative margins (-mt-6/-ml-6 = half of w-12) so its own y-bob
                            transform never fights a centering translate. */}
                        <m.div
                          animate={shouldReduceMotion ? { x: '70%' } : { x: ['0%', '70%'] }}
                          transition={shouldReduceMotion ? { duration: 0 } : { duration: 15, repeat: Infinity, ease: 'linear' }}
                          className="absolute inset-0 z-20 pointer-events-none"
                        >
                          <m.div
                            animate={shouldReduceMotion ? undefined : { y: [0, -2, 0, 2, 0] }}
                            transition={shouldReduceMotion ? undefined : { duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                            className="absolute top-0 -mt-6 -ml-6 pointer-events-auto"
                          >
                            <div className="relative group/vehicle">
                              <div className={`absolute inset-0 bg-gold-500/40 blur-xl scale-150 ${shouldReduceMotion ? '' : 'animate-pulse'}`} />
                              <div className="relative w-12 h-12 rounded-xl bg-gold-500 text-black flex items-center justify-center shadow-2xl transition-transform group-hover/vehicle:scale-110">
                                {result.transportMode === 'sea' ? <Ship size={24} /> : <Truck size={24} />}
                              </div>
                            </div>
                          </m.div>
                        </m.div>
                        {/* GPS coordinates — dynamic or subdued unavailable label */}
                        <div className="absolute -top-6 left-0 text-xs font-mono text-white/55 uppercase tracking-widest">
                          {result.lat != null ? `Lat: ${result.lat.toFixed(4)}° N` : ''}
                        </div>
                        <div className="absolute -top-6 right-0 text-xs font-mono text-white/55 uppercase tracking-widest">
                          {result.lng != null ? `Long: ${result.lng.toFixed(4)}° E` : ''}
                        </div>
                        {(result.lat == null || result.lng == null) && (
                          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-mono text-white/55 tracking-widest">
                            {t('track.no_gps')}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Destination */}
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 rounded-2xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-500 mb-3 group-hover/viz:scale-105 transition-transform">
                        <CheckCircle2 size={24} className={shouldReduceMotion ? '' : 'animate-pulse'} />
                      </div>
                      <span className="text-xs font-black uppercase tracking-[0.2em] text-gold-500 text-center">{result.destination}</span>
                    </div>
                  </div>
                </div>

                {/* Header card */}
                <div className="p-8 rounded-3xl bg-navy-850/80 border border-white/[0.06]">
                  <div className="flex flex-wrap items-start justify-between gap-6 mb-8">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.3em] text-gold-500/60 mb-2">{t('track.reference')}</p>
                      <h2 className="text-3xl font-black text-white tracking-tight">{result.ref}</h2>
                    </div>
                    <span className="px-4 py-2 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-400 text-xs font-black uppercase tracking-widest">
                      {result.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                      // Vessel name is commercially sensitive and no longer served — the
                      // incoterm takes its slot so the grid stays four columns.
                      { icon: Package, label: t('track.fields.product'),  value: result.product },
                      { icon: MapPin,  label: t('track.fields.route'),    value: `${result.origin} → ${result.destination}` },
                      { icon: Clock,   label: t('track.fields.eta'),      value: result.eta },
                      { icon: FileText, label: t('track.fields.incoterm'), value: result.incoterm },
                    ].map(({ icon: Icon, label, value }) => (
                      <div key={label}>
                        <div className="flex items-center gap-1.5 text-white/50 mb-1">
                          <Icon size={10} />
                          <span className="text-xs font-black uppercase tracking-widest">{label}</span>
                        </div>
                        <p className="text-white/80 text-sm font-bold">{value}</p>
                      </div>
                    ))}
                  </div>
                  {/* Contracted tonnage and B/L number used to render here. Both are
                      commercially sensitive and are no longer served to the client;
                      the incoterm moved into the grid above. */}
                </div>

                {/* Timeline */}
                <div className="p-8 rounded-3xl bg-navy-850/80 border border-white/[0.06]">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/55 mb-8">{t('track.timeline')}</h3>
                  <div className="relative">
                    <div className="absolute left-5 top-0 bottom-0 w-px bg-white/[0.05]" />
                    <div className="space-y-8">
                      {result.stages.map((stage, i) => (
                        <m.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }} className="flex gap-6 relative">
                          <div className={`relative z-10 w-10 h-10 shrink-0 rounded-full border-2 flex items-center justify-center ${stage.done ? 'border-gold-500 bg-gold-500/10' : 'border-white/10 bg-navy-850'}`}>
                            {stage.done ? <CheckCircle2 size={16} className="text-gold-500" /> : <Clock size={16} className="text-white/50" />}
                          </div>
                          <div className="pt-1 pb-6">
                            <div className="flex items-center gap-3 mb-1 flex-wrap">
                              <span className={`font-bold text-base ${stage.done ? 'text-white' : 'text-white/55'}`}>{stage.label}</span>
                              <span className="text-xs font-black uppercase tracking-widest text-white/50">{stage.date}</span>
                            </div>
                            {/* stage.detail is deliberately not rendered — the seeded copy
                                names counterparty banks and LC terms ("LC issued by
                                <bank>"). It lives in the private subcollection now, and
                                unmigrated docs still carry it, so never print it here. */}
                          </div>
                        </m.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link to="/contact" className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-gold-500 text-black font-black text-xs uppercase tracking-widest hover:bg-gold-400 transition-colors">
                    {t('track.contact_cta')} <ArrowRight size={14} />
                  </Link>
                  <button
                    onClick={() => setDocModalOpen(true)}
                    className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl border border-gold-500/30 text-gold-400 font-black text-xs uppercase tracking-widest hover:bg-gold-500/10 transition-colors"
                  >
                    <FileText size={14} /> {t('track.request_docs')}
                  </button>
                </div>

              </m.div>
            )}

            {/* Empty state */}
            {!result && !notFound && !loading && !error && (
              <m.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-center py-20 space-y-4">
                <Ship size={56} className="mx-auto text-white/[0.04]" />
                <p className="text-white/50 text-sm font-light">{t('track.empty_hint')}</p>
              </m.div>
            )}

          </AnimatePresence>
        </main>

        {/* Document Request Modal */}
        <AnimatePresence>
          {docModalOpen && result && (
            <m.div
              key="doc-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center px-6"
              style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
              onClick={() => setDocModalOpen(false)}
            >
              <m.div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="track-modal-title"
                initial={{ opacity: 0, scale: 0.93, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.93, y: 20 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-full max-w-md p-8 rounded-3xl"
                style={{
                  background: 'linear-gradient(160deg,#0d1520 0%,#0a1018 100%)',
                  border: '1px solid var(--gold-20)',
                  boxShadow: '0 24px 64px rgba(0,0,0,0.7)',
                }}
                onClick={e => e.stopPropagation()}
              >
                <button
                  onClick={() => setDocModalOpen(false)}
                  aria-label="Close"
                  className="absolute top-4 right-4 w-11 h-11 flex items-center justify-center rounded-xl text-white/55 hover:text-white hover:bg-white/5 transition"
                >
                  <X size={16} />
                </button>

                <div className="mb-6">
                  <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-500/60 block mb-1">{t('track.reference')}: {result.ref}</span>
                  <h3 id="track-modal-title" className="text-xl font-black text-white">{t('track.doc_modal_title')}</h3>
                  <p className="text-white/55 text-sm mt-1 font-light">{t('track.doc_modal_desc')}</p>
                </div>

                <div className="space-y-3">
                  <a
                    href={`https://wa.me/${SITE.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Document request for ${result.ref}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] hover:bg-emerald-500/10 transition group"
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-emerald-400 bg-emerald-500/10 flex-shrink-0">
                      <MessageCircle size={20} />
                    </div>
                    <div>
                      <p className="text-emerald-400 font-bold text-sm">WhatsApp</p>
                      <p className="text-white/55 text-xs">{t('track.doc_whatsapp_sub', { ref: result.ref })}</p>
                    </div>
                    <ArrowRight size={14} className="ml-auto text-emerald-400/40 group-hover:text-emerald-400 transition-colors" />
                  </a>

                  <a
                    href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Document Request – ${result.ref}`)}`}
                    className="flex items-center gap-4 p-4 rounded-2xl border border-gold-500/20 bg-gold-500/[0.04] hover:bg-gold-500/[0.08] transition group"
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-gold-400 bg-gold-500/10 flex-shrink-0">
                      <Mail size={20} />
                    </div>
                    <div>
                      <p className="text-gold-400 font-bold text-sm">Email</p>
                      <p className="text-white/55 text-xs">{t('track.doc_email_sub')}</p>
                    </div>
                    <ArrowRight size={14} className="ml-auto text-gold-400/40 group-hover:text-gold-400 transition-colors" />
                  </a>
                </div>
              </m.div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  )
}
