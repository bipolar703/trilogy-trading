import { useRef, useState, useEffect } from 'react'
import SEO from '@/components/SEO'
import { getSEO } from '@/utils/seo'
import { useStructuredData } from '@/hooks/useStructuredData'
import { Link } from 'react-router-dom'
import { motion, useInView, useReducedMotion, useMotionValue, animate } from 'framer-motion'
import PageTransition from '@/components/PageTransition'
import {
  ArrowRight, Search, ShieldCheck, Truck, BarChart3, Scale, Zap,
  CheckCircle2, Globe2, FileText, TrendingUp, Handshake, ChevronRight
} from 'lucide-react'
import { SERVICES, STATS } from '@/data/siteData'
import { useTranslation } from 'react-i18next'
import LogisticsPath from '@/components/LogisticsPath'
import MagneticButton from '@/components/MagneticButton'
import { AnimatedStat } from '@/components/AnimatedStat'

/* ─── Data ─────────────────────────────────────────────── */
const PRODUCT_SAVINGS: Record<string, { label: string; savingPct: number; basePrice: number }> = {
  urea:   { label: 'Urea 46%N',     savingPct: 0.09, basePrice: 312  },
  dap:    { label: 'DAP',           savingPct: 0.08, basePrice: 578  },
  rebar:  { label: 'Steel Rebar',   savingPct: 0.07, basePrice: 524  },
  hdpe:   { label: 'HDPE Granules', savingPct: 0.10, basePrice: 1140 },
  cement: { label: 'OPC Cement',    savingPct: 0.06, basePrice: 98   },
  gasoil: { label: 'Gas Oil 0.1%',  savingPct: 0.08, basePrice: 762  },
}

const SERVICE_ICONS: Record<string, React.ComponentType<{ size?: number | string; className?: string }>> = {
  'Global Sourcing':       Globe2,
  'Logistics & Shipping':  Truck,
  'Trade Finance':         Scale,
  'Quality Assurance':     ShieldCheck,
  'Market Intelligence':   BarChart3,
  'Agency Representation': Handshake,
  'Sourcing':              Search,
  'Logistics':             Truck,
  'Quality Control':       ShieldCheck,
  'Market Intelligence2':  TrendingUp,
  'Trade Inspection':      FileText,
}

const PROCESS_STEPS = [
  { step: '01', kpi: '24h' },
  { step: '02', kpi: '40+' },
  { step: '03', kpi: '100%' },
  { step: '04', kpi: 'SGS' },
  { step: '05', kpi: '98%' },
]

/* ─── Fade-up helper ────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] as const },
})

/* ─── Ticker tape ───────────────────────────────────────── */
const TICKER = ['Urea 46%N', 'Steel Rebar', 'DAP 18-46-0', 'Gas Oil 0.1%', 'OPC Cement', 'HDPE Granules', 'NPK Blends', 'Copper Cathodes', 'LPG Propane', 'SRF/RDF EN 15359']

function Ticker() {
  const items = [...TICKER, ...TICKER]
  const prefersReducedMotion = useReducedMotion()
  return (
    <div aria-hidden="true" className="relative overflow-hidden h-8 flex items-center border-y border-white/[0.04]">
      <div className="absolute left-0 w-20 h-full bg-gradient-to-r from-[#04080f] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 w-20 h-full bg-gradient-to-l from-[#04080f] to-transparent z-10 pointer-events-none" />
      <motion.div
        className="flex gap-10 whitespace-nowrap"
        animate={prefersReducedMotion ? {} : { x: ['0%', '-50%'] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      >
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-3 text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/50">
            <span className="w-1 h-1 rounded-full bg-gold-400/40 shrink-0" />
            {item}
          </span>
        ))}
      </motion.div>
    </div>
  )
}

/* ─── Service card ──────────────────────────────────────── */
function ServiceCard({ svc, index, variant = 'default' }: { svc: typeof SERVICES[0]; index: number; variant?: 'featured' | 'wide' | 'default' }) {
  const { t } = useTranslation()
  const featuredMetricsRaw = t('services_page.featured_metrics', { returnObjects: true })
  const featuredMetrics: string[] = Array.isArray(featuredMetricsRaw) ? featuredMetricsRaw : []
  const Icon = (SERVICE_ICONS[svc.title] || Zap) as React.ComponentType<{ size?: number; className?: string }>
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  if (variant === 'wide') {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 24 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
        className="group relative flex items-center gap-8 p-8 rounded-[1.5rem] border border-white/[0.06] bg-navy-900/80 hover:border-gold-400/25 transition-[border-color] duration-500 overflow-hidden cursor-default"
      >
        <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-gold-400/0 to-transparent group-hover:via-gold-400/30 transition duration-700" />
        <div className="w-14 h-14 rounded-xl bg-gold-400/[0.06] border border-gold-400/[0.12] flex items-center justify-center text-gold-400/70 group-hover:text-gold-400 group-hover:bg-gold-400/10 group-hover:border-gold-400/25 transition-[color,background-color,border-color] duration-500 shrink-0">
          <Icon size={22} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-black text-white/85 mb-1.5 tracking-tight group-hover:text-white transition-colors duration-300">
            {t(`services.${svc.id}.title`, svc.title)}
          </h3>
          <p className="text-sm text-white/55 leading-relaxed font-light line-clamp-2">
            {t(`services.${svc.id}.desc`, svc.description)}
          </p>
        </div>
        <div className="shrink-0 flex items-center gap-2 text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/30 group-hover:text-gold-400/60 transition-colors duration-500">
          <span>{t('services_page.learn_more')}</span>
          <ChevronRight size={10} className="group-hover:translate-x-1 transition-transform duration-300 rtl-flip" />
        </div>
        <div className="absolute inset-0 rounded-[1.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
          style={{ boxShadow: 'inset 0 0 60px var(--gold-04)' }} />
      </motion.div>
    )
  }

  if (variant === 'featured') {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 32 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.9, delay: 0, ease: [0.16, 1, 0.3, 1] }}
        className="group relative flex flex-col gap-0 p-10 rounded-[1.5rem] border border-white/[0.08] bg-navy-900/80 hover:border-gold-400/25 transition duration-500 overflow-hidden cursor-default h-full"
      >
        <div className="absolute top-0 left-10 right-10 h-px bg-gradient-to-r from-transparent via-gold-400/20 to-transparent group-hover:via-gold-400/40 transition duration-700" />
        <span className="absolute top-8 right-8 rtl:right-auto rtl:left-8 text-xs font-black font-mono text-gold-400/20 group-hover:text-gold-400/40 transition-colors duration-500 tabular-nums">01</span>

        <div className="w-16 h-16 rounded-2xl bg-gold-400/[0.07] border border-gold-400/[0.15] flex items-center justify-center text-gold-400/80 group-hover:text-gold-400 group-hover:bg-gold-400/[0.12] group-hover:border-gold-400/30 transition-[color,background-color,border-color] duration-500 mb-8">
          <Icon size={26} />
        </div>

        <h3 className="text-2xl font-black text-white/90 mb-4 leading-tight tracking-tight group-hover:text-white transition-colors duration-300">
          {t(`services.${svc.id}.title`, svc.title)}
        </h3>
        <p className="text-base text-white/65 leading-[1.75] font-light flex-1 mb-8 max-w-sm">
          {t(`services.${svc.id}.desc`, svc.description)}
        </p>

        {/* Metrics row — only on featured */}
        <div className="flex flex-wrap gap-3 pt-6 border-t border-white/[0.05] mb-6">
          {featuredMetrics.map(m => (
            <span key={m} className="px-3 py-1 rounded-lg bg-gold-400/[0.06] border border-gold-400/[0.12] text-[0.6875rem] font-black uppercase tracking-[0.2em] text-gold-400/60">
              {m}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/35 group-hover:text-gold-400/60 transition-colors duration-500">
          <span>{t('services_page.learn_more')}</span>
          <ChevronRight size={10} className="group-hover:translate-x-1 transition-transform duration-300 rtl-flip" />
        </div>

        <div className="absolute inset-0 rounded-[1.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
          style={{ boxShadow: 'inset 0 0 80px var(--gold-05)' }} />
      </motion.div>
    )
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex flex-col gap-7 p-8 rounded-[1.5rem] border border-white/[0.06] bg-navy-900/80 hover:border-gold-400/25 transition-[border-color] duration-500 overflow-hidden cursor-default"
    >
      <span className="absolute top-7 right-7 rtl:right-auto rtl:left-7 text-xs font-black font-mono text-white/40 group-hover:text-gold-400/30 transition-colors duration-500 tabular-nums">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-gold-400/0 to-transparent group-hover:via-gold-400/30 transition duration-700" />
      <div className="w-12 h-12 rounded-xl bg-gold-400/[0.06] border border-gold-400/[0.12] flex items-center justify-center text-gold-400/70 group-hover:text-gold-400 group-hover:bg-gold-400/10 group-hover:border-gold-400/25 transition duration-500">
        <Icon size={20} />
      </div>
      <div className="flex-1">
        <h3 className="text-lg font-black text-white/85 mb-3 leading-tight tracking-tight group-hover:text-white transition-colors duration-300">
          {t(`services.${svc.id}.title`, svc.title)}
        </h3>
        <p className="text-sm text-white/65 leading-[1.75] font-light group-hover:text-white/75 transition-colors duration-500">
          {t(`services.${svc.id}.desc`, svc.description)}
        </p>
      </div>
      <div className="flex items-center gap-2 text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/40 group-hover:text-gold-400/60 transition-colors duration-500">
        <span>{t('services_page.learn_more')}</span>
        <ChevronRight size={10} className="group-hover:translate-x-1 transition-transform duration-300 rtl-flip" />
      </div>
      <div className="absolute inset-0 rounded-[1.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{ boxShadow: 'inset 0 0 60px var(--gold-04)' }} />
    </motion.div>
  )
}

/* ─── Process step ──────────────────────────────────────── */
function ProcessStep({ step, index }: { step: typeof PROCESS_STEPS[0]; index: number }) {
  const { t } = useTranslation()
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const isRight = index % 2 !== 0

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: isRight ? 30 : -30 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className={`grid md:grid-cols-[1fr_80px_1fr] gap-0 items-start ${isRight ? 'md:[&>:first-child]:order-3 md:[&>:last-child]:order-1' : ''}`}
    >
      {/* Text side */}
      <div className={`pb-12 ${isRight ? 'md:text-right md:pl-10 rtl:md:text-left rtl:md:pl-0 rtl:md:pr-10' : 'md:pr-10 rtl:md:pr-0 rtl:md:pl-10'}`}>
        <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.35em] text-gold-400/40 block mb-2">{t(`services_page.steps.${step.step}.sub`)}</span>
        <h4 className="text-2xl font-black text-white/90 mb-3 tracking-tight leading-tight">{t(`services_page.steps.${step.step}.title`)}</h4>
        <p className="text-sm text-white/65 leading-[1.75] font-light max-w-xs">{t(`services_page.steps.${step.step}.desc`)}</p>
      </div>

      {/* Center column — node + line */}
      <div className="hidden md:flex flex-col items-center">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center shrink-0 z-10 relative"
          style={{
            background: '#060b14',
            border: '1px solid var(--gold-30)',
            boxShadow: '0 0 30px var(--gold-10)',
          }}
        >
          <span className="text-[0.6875rem] font-black font-mono text-gold-400">{step.step}</span>
        </div>
        {index < PROCESS_STEPS.length - 1 && (
          <motion.div
            className="w-px flex-1 min-h-[60px] origin-top"
            style={{ background: 'linear-gradient(to bottom, var(--gold-20), var(--gold-04))' }}
            initial={{ scaleY: 0 }}
            animate={inView ? { scaleY: 1 } : {}}
            transition={{ duration: 0.7, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          />
        )}
      </div>

      {/* KPI side */}
      <div className={`pb-12 flex ${isRight ? 'md:justify-end md:pr-10 rtl:md:justify-start rtl:md:pr-0 rtl:md:pl-10' : 'md:justify-start md:pl-10 rtl:md:pl-0 rtl:md:pr-10'}`}>
        <div className="flex flex-col items-center justify-center w-24 h-24 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
          <span className="text-2xl font-black font-mono text-gold-400 leading-none">{step.kpi}</span>
          <span className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-white/50 mt-1">{t(`services_page.steps.${step.step}.kpiLabel`)}</span>
        </div>
      </div>
    </motion.div>
  )
}

/* ─── Main component ────────────────────────────────────── */
export default function Services() {
  useStructuredData('/services')
  const [volume, setVolume] = useState(500)
  const [product, setProduct] = useState('urea')
  const { t } = useTranslation()
  const certBadgesRaw = t('services_page.cert_badges', { returnObjects: true })
  const certBadges: string[] = Array.isArray(certBadgesRaw) ? certBadgesRaw : []
  const prefersReducedMotion = useReducedMotion()
  const STAT_KEYS = ['stats.years', 'stats.countries', 'stats.projects', 'stats.satisfaction']

  const selected = PRODUCT_SAVINGS[product]
  const marketCost = volume * selected.basePrice
  const trilogyCost = marketCost * (1 - selected.savingPct)
  const savings = marketCost - trilogyCost
  const savingsPct = (selected.savingPct * 100).toFixed(0)

  const savingsMotion = useMotionValue(savings)
  const savingsRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (prefersReducedMotion) {
      if (savingsRef.current) savingsRef.current.textContent = '$' + Math.round(savings).toLocaleString()
      savingsMotion.set(savings)
      return
    }
    const controls = animate(savingsMotion, savings, {
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(v) {
        if (savingsRef.current) {
          savingsRef.current.textContent = '$' + Math.round(v).toLocaleString()
        }
      },
    })
    return controls.stop
  }, [savings, prefersReducedMotion, savingsMotion])

  return (
    <PageTransition>
      <div className="min-h-screen bg-navy-950">
        <SEO
          title="Trade Services"
          description="End-to-end commodity trade services: global sourcing, logistics, trade finance, SGS quality assurance, market intelligence, and agency representation across MENA."
          path="/services"
          keywords={getSEO('/services').keywords.join(', ')}
          dateModified="2026-04-22"
        />

        {/* ══════════════════════════════════════════════════
            HERO
        ══════════════════════════════════════════════════ */}
        <section aria-label="Services overview" className="relative pt-32 pb-20 px-6 overflow-hidden">

          {/* Background texture */}
          <div className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle at 20% 50%, var(--gold-04) 0%, transparent 50%), radial-gradient(circle at 80% 20%, var(--gold-03) 0%, transparent 40%)',
            }}
          />
          <div className="absolute inset-0 pointer-events-none opacity-[0.018]"
            style={{
              backgroundImage: 'linear-gradient(var(--gold-80) 1px, transparent 1px), linear-gradient(90deg, var(--gold-80) 1px, transparent 1px)',
              backgroundSize: '80px 80px',
            }}
          />

          <div className="max-w-7xl mx-auto">
            {/* Eyebrow */}
            <motion.div {...fadeUp(0)} className="mb-10">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-gold-400/15 bg-gold-400/[0.04]">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
                <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/80">{t('services_page.hero_eyebrow')}</span>
                <span className="text-[0.6875rem] font-mono text-white/50">EST. 2009</span>
              </div>
            </motion.div>

            <div className="grid lg:grid-cols-[1fr_auto] gap-12 items-end mb-20">
              <div>
                <motion.h1
                  {...fadeUp(0.05)}
                  className="font-black text-white leading-[0.92] tracking-tight"
                  style={{ fontSize: 'clamp(52px, 8vw, 120px)' }}
                >
                  {t('services_page.hero_h1')}
                  <br />
                  <span className="italic font-black text-gold-400">
                    {t('services_page.hero_h2')}
                  </span>
                </motion.h1>
              </div>

              <motion.div {...fadeUp(0.15)} className="lg:pb-4 max-w-xs">
                <p className="text-white/35 leading-relaxed text-base font-light">
                  {t('services_page.hero_desc')}
                </p>
              </motion.div>
            </div>

            {/* Stats row */}
            <motion.div {...fadeUp(0.2)} className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/[0.05] rounded-2xl overflow-hidden border border-white/[0.05]">
              {STATS.map((s, idx) => (
                <div key={s.label} className="flex flex-col items-center justify-center py-8 px-6 bg-navy-950 hover:bg-navy-900 transition-colors duration-300">
                  <AnimatedStat value={s.value} className="text-3xl font-black font-mono text-white tracking-tight mb-1 tabular-nums" />
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/50">{t(STAT_KEYS[idx])}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Ticker tape */}
        <Ticker />

        {/* ══════════════════════════════════════════════════
            SERVICES GRID
        ══════════════════════════════════════════════════ */}
        <section aria-label="Our trade services" className="section-lazy py-28 px-6">
          <div className="max-w-7xl mx-auto">

            <motion.div {...fadeUp(0)} className="flex items-end justify-between mb-14 border-b border-white/[0.05] pb-8">
              <div>
                <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/50 block mb-3">{t('services_page.grid_eyebrow')}</span>
                <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">
                  {t('services_page.grid_heading')}
                </h2>
              </div>
              <span className="hidden md:block text-xs font-black font-mono text-white/40 uppercase tracking-widest">
                {SERVICES.length} {t('services_page.grid_count_suffix')}
              </span>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Row 1: featured (2/3) + default (1/3) */}
              <div className="md:col-span-2 h-full">
                <ServiceCard svc={SERVICES[0]} index={0} variant="featured" />
              </div>
              <ServiceCard svc={SERVICES[1]} index={1} />

              {/* Row 2: three defaults */}
              <ServiceCard svc={SERVICES[2]} index={2} />
              <ServiceCard svc={SERVICES[3]} index={3} />
              <ServiceCard svc={SERVICES[4]} index={4} />

              {/* Row 3: wide strip spanning full width */}
              <div className="md:col-span-3">
                <ServiceCard svc={SERVICES[5]} index={5} variant="wide" />
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            TRADE FLOW
        ══════════════════════════════════════════════════ */}
        <section aria-label="End-to-end trade flow process" className="section-lazy py-24 px-6 bg-navy-900 border-y border-white/[0.04]">
          <div className="max-w-7xl mx-auto">

            <motion.div {...fadeUp(0)} className="text-center mb-16">
              <span aria-hidden="true" className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/45 block mb-4">{t('services_page.flow_eyebrow')}</span>
              <h2 className="text-3xl md:text-4xl font-black text-white/85 tracking-tight mb-3">
                {t('services_page.flow_heading')}
              </h2>
              <p className="text-white/50 text-sm max-w-lg mx-auto font-light leading-relaxed">
                {t('services_page.flow_desc')}
              </p>
            </motion.div>

            <motion.div
              {...fadeUp(0.1)}
              className="rounded-2xl border border-white/[0.05] bg-navy-950/60 p-6 md:p-10"
            >
              <LogisticsPath />
            </motion.div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            ROI CALCULATOR
        ══════════════════════════════════════════════════ */}
        <section aria-label="Trade cost savings calculator" className="section-lazy py-32 px-6 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 50% 0%, var(--gold-04) 0%, transparent 60%)' }}
          />

          <div className="max-w-5xl mx-auto relative z-10">

            <motion.div {...fadeUp(0)} className="text-center mb-16">
              <span aria-hidden="true" className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/45 block mb-4">{t('services_page.calc_eyebrow')}</span>
              <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">
                {t('services_page.calc_h1')}
                <span className="italic text-gold-400"> {t('services_page.calc_h2')}</span>
              </h2>
              <p className="text-white/65 max-w-md mx-auto text-base font-light">
                {t('services_page.calc_desc')}
              </p>
            </motion.div>

            <motion.div
              {...fadeUp(0.1)}
              className="rounded-[2rem] border border-white/[0.07] bg-navy-900 overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,0.5)]"
            >
              {/* Top header bar */}
              <div className="flex items-center justify-between px-8 py-4 border-b border-white/[0.05] bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-gold-400/40" />
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/65">ROI Calculator</span>
                </div>
                <span className="text-[0.6875rem] font-mono text-white/40 uppercase tracking-widest">trilogy-trade.v2</span>
              </div>

              <div className="grid md:grid-cols-2 gap-0">

                {/* Left: inputs */}
                <div className="p-8 md:p-10 border-r border-white/[0.05] rtl:border-r-0 rtl:border-l rtl:border-l-white/[0.05] space-y-9">
                  <div>
                    <label className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/50 block mb-4">{t('services_page.calc_commodity_label')}</label>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(PRODUCT_SAVINGS).map(([key]) => (
                        <motion.button
                          key={key}
                          onClick={() => setProduct(key)}
                          whileTap={prefersReducedMotion ? {} : { scale: 0.96 }}
                          className={`px-3 py-3 min-h-[44px] rounded-xl text-[0.6875rem] font-black uppercase tracking-widest text-left rtl:text-right transition duration-200 ${
                            product === key
                              ? 'bg-gold-400/15 border border-gold-400/35 text-gold-300'
                              : 'bg-white/[0.02] border border-white/[0.06] text-white/50 hover:border-white/15 hover:text-white/40'
                          }`}
                        >
                          {t(`services_page.calc_products.${key}`)}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <label className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/50">{t('services_page.calc_volume_label')}</label>
                      <span className="text-gold-400 font-black font-mono tabular-nums">{volume.toLocaleString()} MT</span>
                    </div>
                    <input
                      type="range" min={50} max={5000} step={50}
                      value={volume} onChange={e => setVolume(Number(e.target.value))}
                      className="w-full h-[2px] bg-white/10 rounded-full appearance-none cursor-pointer
                        [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4
                        [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full
                        [&::-webkit-slider-thumb]:bg-gold-400 [&::-webkit-slider-thumb]:cursor-pointer
                        [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(212,175,55,0.6)]"
                    />
                    <div className="flex justify-between text-[0.6875rem] text-white/40 font-black uppercase tracking-widest mt-2">
                      <span>{t('services_page.calc_vol_min')}</span><span>{t('services_page.calc_vol_max')}</span>
                    </div>
                  </div>
                </div>

                {/* Right: results */}
                <div className="p-8 md:p-10 space-y-4">
                  <p className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/50 mb-6">{t('services_page.calc_outcome')}</p>

                  <div className="flex justify-between items-center py-4 border-b border-white/[0.05]">
                    <span className="text-xs font-black uppercase tracking-wider text-white/65">{t('services_page.calc_market_rate')}</span>
                    <span className="text-white/50 font-black font-mono tabular-nums text-sm line-through decoration-white/20">
                      ${marketCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-4 border-b border-white/[0.05]">
                    <span className="text-xs font-black uppercase tracking-wider text-gold-400/70">{t('services_page.calc_via_trilogy')}</span>
                    <span className="text-gold-400 font-black font-mono tabular-nums text-sm">
                      ${trilogyCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  </div>

                  <motion.div
                    key={`${volume}-${product}`}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-6 p-7 rounded-2xl text-center"
                    style={{
                      background: 'linear-gradient(135deg, var(--gold-08) 0%, var(--gold-03) 100%)',
                      border: '1px solid var(--gold-20)',
                    }}
                  >
                    <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/50 block mb-3">{t('services_page.calc_savings')}</span>
                    <span ref={savingsRef} className="text-5xl font-black font-mono text-gold-400 tabular-nums block mb-2">
                      ${Math.round(savings).toLocaleString()}
                    </span>
                    <span className="text-xs text-gold-400/40 font-black uppercase tracking-widest">
                      {t('services_page.calc_below_spot', { pct: savingsPct })}
                    </span>
                  </motion.div>

                  <p className="text-[0.6875rem] text-white/40 font-mono text-center leading-relaxed pt-2">
                    {t('services_page.calc_disclaimer')}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            PROCESS STEPS
        ══════════════════════════════════════════════════ */}
        <section aria-label="How Trilogy Trading works" className="section-lazy py-32 px-6 bg-navy-900 border-t border-white/[0.04]">
          <div className="max-w-4xl mx-auto">

            <motion.div {...fadeUp(0)} className="text-center mb-24">
              <span aria-hidden="true" className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/45 block mb-4">{t('services_page.process_eyebrow')}</span>
              <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">
                {t('services_page.process_heading')}
              </h2>
              <p className="text-white/50 text-sm max-w-md mx-auto font-light leading-relaxed">
                {t('services_page.process_desc')}
              </p>
            </motion.div>

            <div className="space-y-0">
              {PROCESS_STEPS.map((step, i) => (
                <ProcessStep key={step.step} step={step} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            CTA
        ══════════════════════════════════════════════════ */}
        <section aria-label="Request a commodity quote" className="section-lazy py-32 px-6 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 50% 100%, var(--gold-05) 0%, transparent 60%)' }}
          />

          <motion.div {...fadeUp(0)} className="max-w-4xl mx-auto">
            <div
              className="relative rounded-[2.5rem] overflow-hidden p-14 md:p-20 text-center"
              style={{
                background: 'linear-gradient(135deg, #04080f 0%, #060b14 100%)',
                border: '1px solid var(--gold-12)',
                boxShadow: '0 0 0 1px var(--gold-04), 0 40px 120px rgba(0,0,0,0.6)',
              }}
            >
              {/* Top line */}
              <div className="absolute top-0 left-1/4 right-1/4 h-px"
                style={{ background: 'linear-gradient(90deg, transparent, var(--gold-40), transparent)' }} />

              <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/40 block mb-6">{t('services_page.cta_eyebrow')}</span>

              <h2
                className="font-black text-white mb-6 tracking-tight"
                style={{ fontSize: 'clamp(32px, 5vw, 68px)', lineHeight: 1 }}
              >
                {t('services_page.cta_h1')}
                <br />
                <span className="italic text-gold-400">
                  {t('services_page.cta_h2')}
                </span>
              </h2>

              <p className="text-white/65 text-base font-light max-w-md mx-auto mb-12 leading-relaxed">
                {t('services_page.cta_desc')}
              </p>

              <MagneticButton>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl text-black text-[0.6875rem] font-black uppercase tracking-[0.3em] transition duration-300 hover:scale-105 active:scale-95 rtl:flex-row-reverse"
                  style={{
                    background: 'var(--gradient-gold)',
                    boxShadow: '0 12px 40px var(--gold-20)',
                  }}
                >
                  {t('services_page.cta_button')}
                  <ArrowRight size={16} className="rtl-flip" />
                </Link>
              </MagneticButton>

              <div className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-3">
                {certBadges.map(item => (
                  <div key={item} className="flex items-center gap-2 text-[0.6875rem] font-black uppercase tracking-[0.2em] text-white/50">
                    <CheckCircle2 size={11} className="text-gold-400/40" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

      </div>
    </PageTransition>
  )
}
