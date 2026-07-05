import { useEffect, useState, useRef, memo } from 'react'
import { m, AnimatePresence, useMotionValue, animate, useReducedMotion, useInView } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Globe2, ShieldCheck, Building2, Activity } from 'lucide-react'
import MagneticButton from '@/components/MagneticButton'
import { useTranslation } from 'react-i18next'
import { useTouchDevice } from '@/contexts/TouchDeviceContext'

// True when this page was captured by the Playwright prerenderer, OR is
// being captured right now. Two flags because they exist at different times:
//  - __IS_PRERENDERING__ is set by prerender.ts before page JS runs, true
//    only during the capture visit itself.
//  - data-prerendered is stamped onto <html> by inject-schemas.mjs AFTER
//    the capture, present only in the shipped static file a real visitor gets.
// Both must resolve to the same settled (phase 4, no animation) render, or
// the snapshot captures a mid-cascade frame that won't match what a real
// visitor's client render produces — a hydration mismatch that makes React
// discard the prerendered DOM and rebuild it, which is worse than not
// prerendering at all.
const IS_PRERENDERED = typeof document !== 'undefined'
  ? document.documentElement.hasAttribute('data-prerendered') ||
    (window as unknown as Record<string, unknown>).__IS_PRERENDERING__ === true
  : false

/* ─── Indicative trade data (static reference values, not a live feed) ─── */
const INDICATIVE_DATA = [
  { code: 'UREA-46N',   price: '$312',   change: '+2.1%', up: true  },
  { code: 'DAP-18/46',  price: '$578',   change: '+0.8%', up: true  },
  { code: 'REBAR-A615', price: '$524',   change: '-1.2%', up: false },
  { code: 'GASOIL-01',  price: '$762',   change: '+3.4%', up: true  },
  { code: 'HDPE-FLM',   price: '$1,140', change: '+1.7%', up: true  },
  { code: 'OPC-CEMENT', price: '$98',    change: '-0.5%', up: false },
]

/* ─── Animated counter ──────────────────────────────────── */
const LiveNumber = memo(function LiveNumber({ to, prefix = '', suffix = '' }: { to: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const val = useMotionValue(0)
  const [announced, setAnnounced] = useState('')
  useEffect(() => {
    const ctrl = animate(val, to, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(v) {
        if (ref.current) ref.current.textContent = prefix + Math.round(v).toString() + suffix
      },
      onComplete() {
        setAnnounced(prefix + to.toString() + suffix)
      },
    })
    return ctrl.stop
  }, [to, prefix, suffix, val])
  return (
    <>
      <span ref={ref} aria-hidden="true">{prefix}0{suffix}</span>
      <span className="sr-only" aria-live="polite" aria-atomic="true">{announced}</span>
    </>
  )
})

/* ─── Blueprint scan line ───────────────────────────────── */
const ScanLine = memo(function ScanLine({ active }: { active: boolean }) {
  return (
    <div aria-hidden="true">
    {/* Sweep via a y-transform on a full-height wrapper: a percentage translate
        resolves against the wrapper's own (full-parent) height, so y:-1%→101%
        walks the top-anchored line across the parent — compositor-only, unlike
        animating `top` which forces layout every frame of the sweep. */}
    <AnimatePresence>
      {active && (
        <m.div
          className="absolute inset-0 pointer-events-none z-30"
          initial={{ y: '-1%', opacity: 0 }}
          animate={{ y: '101%', opacity: [0, 0.6, 0.6, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: 'linear', times: [0, 0.05, 0.95, 1], delay: 0.4 }}
        >
          <div className="absolute left-0 right-0 top-0 w-full h-px bg-gold-400/50" />
          <div className="absolute left-0 right-0 top-0 w-full h-8 -mt-4"
            style={{ background: 'linear-gradient(to bottom, var(--gold-08), transparent)' }} />
        </m.div>
      )}
    </AnimatePresence>
    </div>
  )
})

/* ─── Blueprint grid ────────────────────────────────────── */
const BlueprintGrid = memo(function BlueprintGrid({ visible }: { visible: boolean }) {
  return (
    <m.div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
      initial={IS_PRERENDERED ? false : { opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 1.2, delay: 0.4 }}
    >
      {/* Main grid */}
      <div className="absolute inset-0 opacity-[0.022]"
        style={{
          backgroundImage: 'linear-gradient(var(--gold-90) 1px, transparent 1px), linear-gradient(90deg, var(--gold-90) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />
      {/* Fine grid */}
      <div className="absolute inset-0 opacity-0"
        style={{
          backgroundImage: 'linear-gradient(var(--gold-70) 1px, transparent 1px), linear-gradient(90deg, var(--gold-70) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />
      {/* Center crosshair */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 max-w-[600px] w-full aspect-square pointer-events-none">
        <svg viewBox="0 0 600 600" className="w-full h-full opacity-[0.06]" style={{ color: 'var(--color-gold-400)' }}>
          <circle cx="300" cy="300" r="280" fill="none" stroke="currentColor" strokeWidth="0.5" />
          <circle cx="300" cy="300" r="200" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 4" />
          <circle cx="300" cy="300" r="120" fill="none" stroke="currentColor" strokeWidth="0.5" />
          <line x1="300" y1="0" x2="300" y2="600" stroke="currentColor" strokeWidth="0.5" strokeDasharray="6 6" />
          <line x1="0" y1="300" x2="600" y2="300" stroke="currentColor" strokeWidth="0.5" strokeDasharray="6 6" />
          <m.path
            d="M300,20 L300,580"
            fill="none" stroke="currentColor" strokeWidth="1"
            initial={IS_PRERENDERED ? false : { pathLength: 0, opacity: 0 }}
            animate={visible ? { pathLength: 1, opacity: 0.15 } : {}}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
          />
        </svg>
      </div>
    </m.div>
  )
})

/* ─── Watermark TRILOGY letters ─────────────────────────── */
const BRAND = 'TRILOGY'.split('')

const BrandWatermark = memo(function BrandWatermark({ visible }: { visible: boolean }) {
  const prefersReducedMotion = useReducedMotion()
  return (
    <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden select-none">
      <div className="flex">
        {BRAND.map((char, i) => (
          <m.span
            key={i}
            className="font-black leading-none text-white"
            style={{
              fontSize: 'clamp(60px, 18vw, 280px)',
              letterSpacing: '0.05em',
            }}
            initial={IS_PRERENDERED ? false : (prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: (i - 3) * 80, scale: 0.9 })}
            animate={prefersReducedMotion
              ? (visible ? { opacity: 0.028 } : { opacity: 0 })
              : (visible ? { opacity: 0.028, x: 0, scale: 1 } : { opacity: 0 })
            }
            transition={{
              duration: 1.0,
              delay: 0.5 + i * 0.04,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {char}
          </m.span>
        ))}
      </div>
    </div>
  )
})

/* ─── Live data ticker card ─────────────────────────────── */
const DataCard = memo(function DataCard({ item, delay, visible }: { item: typeof INDICATIVE_DATA[0]; delay: number; visible: boolean }) {
  return (
    <m.div
      aria-hidden="true"
      initial={IS_PRERENDERED ? false : { opacity: 0, y: 12, scale: 0.97 }}
      animate={visible ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ delay, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center gap-3 px-3 py-2 rounded-lg border border-white/[0.06] bg-navy-900/90"
    >
      <div className="flex flex-col min-w-0">
        <span className="text-xs font-black font-mono uppercase tracking-[0.2em] text-white/55 leading-none mb-0.5">
          {item.code}
        </span>
        <span className="text-[0.8125rem] font-black font-mono text-white/80 leading-none">
          {item.price}
        </span>
      </div>
      <span
        className="text-xs font-black font-mono leading-none px-1.5 py-0.5 rounded"
        style={{
          color: item.up ? 'var(--tick-up)' : 'var(--tick-dn)',
          background: item.up
            ? 'color-mix(in srgb, var(--tick-up) 10%, transparent)'
            : 'color-mix(in srgb, var(--tick-dn) 10%, transparent)',
        }}
      >
        {item.change}
      </span>
    </m.div>
  )
})

/* ─── Ambient orbs ──────────────────────────────────────── */
const AmbientOrbs = memo(function AmbientOrbs() {
  const prefersReducedMotion = useReducedMotion()
  const isTouch = useTouchDevice()
  const containerRef = useRef<HTMLDivElement>(null)
  const inView = useInView(containerRef)
  // Infinite opacity cycles keep a compositor layer alive for 18-22s loops.
  // Touch devices already push the animation budget hard — skip entirely.
  // Pause when hero scrolls off-screen to avoid background compositor work.
  const shouldAnimate = !prefersReducedMotion && !isTouch && inView
  return (
    <div ref={containerRef} aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
      <m.div
        className="absolute top-[-15%] right-[-5%] w-[70vw] h-[70vw] rounded-full"
        style={{ background: 'radial-gradient(circle, var(--gold-06) 0%, var(--gold-03) 40%, transparent 65%)', opacity: 0.7 }}
        animate={shouldAnimate ? { scale: [0.97, 1.03, 0.97] } : {}}
        transition={{ duration: 18, repeat: shouldAnimate ? Infinity : 0, ease: 'easeInOut', delay: 0.5 }}
      />
      <m.div
        className="absolute bottom-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(30,41,80,0.35) 0%, rgba(30,41,80,0.1) 45%, transparent 65%)', opacity: 0.6 }}
        animate={shouldAnimate ? { scale: [0.97, 1.03, 0.97] } : {}}
        transition={{ duration: 22, repeat: shouldAnimate ? Infinity : 0, ease: 'easeInOut', delay: 3.5 }}
      />
    </div>
  )
})

/* ─── Main component ────────────────────────────────────── */
export default function CinematicHero() {
  const { t, i18n } = useTranslation()
  const isAr = i18n.language === 'ar'
  const prefersReducedMotion = useReducedMotion()
  const isTouch = useTouchDevice()
  // If prerendered: start at final phase so no setState churn during hydration.
  // If fresh SPA navigation: start at 0 and animate through phases normally.
  const [phase, setPhase] = useState(() => IS_PRERENDERED ? 4 : 0)
  const [scanActive, setScanActive] = useState(false)

  useEffect(() => {
    // Scan line always plays on mount (visual polish, not LCP-critical)
    const t0  = setTimeout(() => setScanActive(true),  100)
    const t0b = setTimeout(() => setScanActive(false), 900)

    if (!IS_PRERENDERED) {
      // Phase cascade — only needed for non-prerendered loads (SPA navigation)
      const t1 = setTimeout(() => setPhase(1), 150)   // grid + watermark
      const t2 = setTimeout(() => setPhase(2), 400)   // badge + headline
      const t3 = setTimeout(() => setPhase(3), 700)   // subtitle + data
      const t4 = setTimeout(() => setPhase(4), 950)   // CTAs + trust badges
      return () => { clearTimeout(t0); clearTimeout(t0b); clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4) }
    }

    return () => { clearTimeout(t0); clearTimeout(t0b) }
  }, [])

  return (
    <section className="relative min-h-[100dvh] flex flex-col justify-center overflow-hidden bg-transparent pt-24 pb-16">
      <AmbientOrbs />
      {/* BlueprintGrid (SVG path animation) and BrandWatermark (7 m letters)
          are purely decorative — skip them on touch devices to reduce the animation
          budget on mobile CPUs that are already rendering the hero slideshow. */}
      {!isTouch && <BlueprintGrid visible={phase >= 1} />}
      {!isTouch && <BrandWatermark visible={phase >= 1} />}
      <ScanLine active={scanActive} />

      {/* Corner tags — decorative orientation markers */}
      <m.div
        aria-hidden="true"
        className="absolute top-8 left-8 flex flex-col gap-1 pointer-events-none z-20"
        initial={IS_PRERENDERED ? false : { opacity: 0 }}
        animate={{ opacity: phase >= 2 ? 1 : 0 }}
        transition={{ duration: 0.6 }}
      >
        <span className="text-xs font-black font-mono uppercase tracking-[0.4em] text-white/55">AMMAN, JO — HQ</span>
        <span className="text-xs font-black font-mono uppercase tracking-[0.3em] text-gold-400/25">TRILOGY TRADING LLC</span>
      </m.div>
      <m.div
        aria-hidden="true"
        className="absolute top-8 right-8 flex flex-col items-end gap-1 pointer-events-none z-20"
        initial={IS_PRERENDERED ? false : { opacity: 0 }}
        animate={{ opacity: phase >= 2 ? 1 : 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-black font-mono uppercase tracking-[0.3em] text-emerald-400/50">MARKETS OPEN</span>
        </div>
        <span className="text-xs font-mono text-white/55 uppercase tracking-widest">EST. 2014</span>
      </m.div>

      {/* ── Main content ── */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">

        {/* Badge */}
        <m.div
          className="flex justify-center mb-10"
          initial={IS_PRERENDERED ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: phase >= 2 ? 1 : 0, y: phase >= 2 ? 0 : 16 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full border border-gold-400/15 bg-gold-400/[0.04]">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-gold-400" />
              <span className="w-1 h-1 rounded-full bg-gold-400/40" />
            </div>
            <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-400/80">
              {t('home.hero.badge', 'Amman Headquartered · Global Commodity Trading')}
            </span>
            <span className="hidden md:block text-xs font-mono text-white/50 border-l border-white/10 pl-3">
              20 ACTIVE MARKETS
            </span>
          </div>
        </m.div>

        {/* Headline */}
        <div className="text-center mb-8 overflow-hidden">
          <m.h1
            className={`font-black text-white tracking-tight ${isAr ? 'leading-[1.15]' : 'leading-[0.88]'}`}
            style={{ fontSize: 'clamp(52px, 9vw, 128px)' }}
            initial={IS_PRERENDERED ? false : { opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' }}
            animate={phase >= 2
              ? { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
              : {}
            }
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            {t('home.hero.title1')}
          </m.h1>
          <m.div
            className="overflow-hidden"
            initial={IS_PRERENDERED ? false : { opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' }}
            animate={phase >= 2
              ? { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
              : {}
            }
            transition={{ duration: 0.9, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            <span
              className={`font-black tracking-tight text-gold-400 ${isAr ? 'leading-[1.15]' : 'leading-[0.88] italic'}`}
              style={{ fontSize: 'clamp(52px, 9vw, 128px)' }}
            >
              {t('home.hero.title2')}
            </span>
          </m.div>
        </div>

        {/* Subtitle */}
        <m.p
          className="text-center text-white/80 text-lg md:text-xl max-w-2xl mx-auto font-semibold leading-relaxed mb-12"
          initial={IS_PRERENDERED ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: phase >= 3 ? 1 : 0, y: phase >= 3 ? 0 : 16 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          {t('home.hero.subtitle')}
        </m.p>

        {/* CTAs */}
        <m.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          initial={IS_PRERENDERED ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: phase >= 4 ? 1 : 0, y: phase >= 4 ? 0 : 16 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <MagneticButton>
            <Link
              to="/products"
              className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl text-black text-xs font-black uppercase tracking-[0.3em] transition hover:scale-105 active:scale-95"
              style={{
                background: 'var(--gradient-gold-btn)',
                boxShadow: '0 12px 40px var(--gold-22)',
              }}
            >
              {t('home.hero.cta_products')}
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </MagneticButton>
          <Link
            to="/contact"
            className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl border border-white/[0.09] bg-white/[0.03] text-white/60 hover:text-white hover:border-white/20 text-xs font-black uppercase tracking-[0.3em] transition"
          >
            {t('home.hero.cta_quote')}
          </Link>
        </m.div>

        {/* Live data strip */}
        <m.div
          initial={IS_PRERENDERED ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: phase >= 3 ? 1 : 0, y: phase >= 3 ? 0 : 12 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-center gap-2 mb-14"
        >
          <div className="flex items-center gap-2 mr-2">
            <Activity size={11} className="text-emerald-400/60" />
            <span className="text-xs font-black uppercase tracking-[0.3em] text-white/60">Indicative Prices</span>
          </div>
          {INDICATIVE_DATA.map((item, i) => (
            <DataCard key={item.code} item={item} delay={i * 0.07} visible={phase >= 3} />
          ))}
        </m.div>

        {/* Trust badges */}
        <m.div
          className="flex flex-wrap justify-center gap-6 text-xs font-black tracking-[0.25em] text-white/55 uppercase"
          initial={IS_PRERENDERED ? false : { opacity: 0 }}
          animate={{ opacity: phase >= 4 ? 1 : 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <span className="flex items-center gap-2 hover:text-gold-400/60 transition-colors duration-300 cursor-default">
            <ShieldCheck size={12} className="text-gold-400/35" />
            {t('home.hero.trust1')}
          </span>
          <span className="text-white/[0.06]">·</span>
          <span className="flex items-center gap-2 hover:text-gold-400/60 transition-colors duration-300 cursor-default">
            <Globe2 size={12} className="text-gold-400/35" />
            {t('home.hero.trust2')}
          </span>
          <span className="text-white/[0.06]">·</span>
          <span className="flex items-center gap-2 hover:text-gold-400/60 transition-colors duration-300 cursor-default">
            <Building2 size={12} className="text-gold-400/35" />
            {t('home.hero.trust3')}
          </span>
        </m.div>

        {/* Credential stats — mobile only (md+ uses the absolute-positioned strip below) */}
        <m.div
          className="flex md:hidden flex-wrap justify-center gap-x-8 gap-y-4 pt-10"
          initial={IS_PRERENDERED ? false : { opacity: 0 }}
          animate={{ opacity: phase >= 4 ? 1 : 0 }}
          transition={{ duration: 0.8, delay: 0.35 }}
        >
          {[
            { num: 5,  suffix: '',  label: 'Commodity classes' },
            { num: 40, suffix: '+', label: 'Countries served' },
            { num: 15, suffix: '+', label: 'Years active' },
            { num: null, text: 'SGS', label: 'Third-party certified' },
          ].map((item) => (
            <div key={item.label} className="flex items-baseline gap-1.5">
              <span className="text-xl font-black font-mono text-white/80 tracking-tight tabular-nums">
                {item.num !== null && phase >= 4
                  ? <LiveNumber to={item.num} suffix={item.suffix ?? ''} />
                  : (item.text ?? `${item.num}${item.suffix ?? ''}`)}
              </span>
              <span className="text-xs font-black uppercase tracking-[0.2em] text-white/55">{item.label}</span>
            </div>
          ))}
        </m.div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
        style={{ background: 'linear-gradient(to top, var(--color-navy-deep), transparent)' }} />

      {/* ── Unified bottom bar — credential stats + scroll cue ── */}
      <m.div
        className="absolute bottom-0 left-0 right-0 hidden md:flex flex-col items-center gap-3 pb-7 z-20"
        initial={IS_PRERENDERED ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: phase >= 3 ? 1 : 0, y: phase >= 3 ? 0 : 16 }}
        transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Scroll cue — sits above the stats */}
        <m.div
          aria-hidden="true"
          className="flex flex-col items-center gap-1.5"
          initial={IS_PRERENDERED ? false : { opacity: 0 }}
          animate={{ opacity: phase >= 4 ? 0.4 : 0 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <span className="text-xs font-black uppercase tracking-[0.4em] text-white/55">Scroll</span>
          <m.div
            className="w-px h-6 bg-gradient-to-b from-gold-400/40 to-transparent"
            animate={prefersReducedMotion ? {} : { scaleY: [0.3, 1, 0.3], originY: 0 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </m.div>

        {/* Credential stats row */}
        <div className="flex items-center gap-8">
          {[
            { num: 5,  suffix: '',  label: 'Commodity classes' },
            { num: 40, suffix: '+', label: 'Countries served' },
            { num: 15, suffix: '+', label: 'Years active' },
            { num: null, text: 'SGS', label: 'Third-party certified' },
          ].map((item, i) => (
            <m.div
              key={item.label}
              initial={IS_PRERENDERED ? false : { opacity: 0 }}
              animate={{ opacity: phase >= 3 ? 1 : 0 }}
              transition={{ delay: 0.35 + i * 0.07, duration: 0.5 }}
              className="flex items-baseline gap-2"
            >
              <span className="text-xl font-black font-mono text-white/80 tracking-tight tabular-nums">
                {item.num !== null && phase >= 3
                  ? <LiveNumber to={item.num} suffix={item.suffix ?? ''} />
                  : (item.text ?? `${item.num}${item.suffix ?? ''}`)}
              </span>
              <span className="text-xs font-black uppercase tracking-[0.2em] text-white/55">{item.label}</span>
            </m.div>
          ))}
        </div>
      </m.div>

    </section>
  )
}
