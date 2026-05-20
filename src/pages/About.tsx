import { Link } from 'react-router-dom'
import SEO from '@/components/SEO'
import { useStructuredData } from '@/hooks/useStructuredData'
import { motion, useScroll, useTransform, useInView, useReducedMotion } from 'framer-motion'
import PageTransition from '@/components/PageTransition'
import {
  ArrowRight, ShieldCheck, Target, Globe, Zap, Users,
  Building2, Landmark, Check, MapPin
} from 'lucide-react'
import { STATS } from '@/data/siteData'
import MagneticButton from '@/components/MagneticButton'
import { useTranslation } from 'react-i18next'
import { useRef } from 'react'

/* ─── Data ─────────────────────────────────────────────── */
const MILESTONE_YEARS = ['2009', '2013', '2016', '2019', '2022', '2026']

const VALUE_ICONS = [
  ShieldCheck, Target, Globe, Zap,
]
const VALUE_KEYS = ['integrity', 'precision', 'reach', 'speed']
// Specific certifications/facts per value — replaces generic "PROTOCOL VERIFIED"
const VALUE_CREDENTIALS = [
  'ISO 9001:2015 · UCP 600',
  'SGS · Intertek Certified',
  'Incoterms 2020 · 40+ Countries',
  '14–45 Day Lead Time',
]
const VALUE_COLORS = [
  { accent: 'var(--color-gold-400)',    faint: 'var(--gold-07)',              border: 'var(--gold-20)'              },
  { accent: 'var(--color-blue-400)',    faint: 'rgba(96,165,250,0.07)',       border: 'rgba(96,165,250,0.2)'        },
  { accent: 'var(--color-emerald-400)', faint: 'rgba(52,211,153,0.07)',       border: 'rgba(52,211,153,0.2)'        },
  { accent: 'var(--color-pink-400)',    faint: 'rgba(244,114,182,0.07)',      border: 'rgba(244,114,182,0.2)'       },
]

const TEAM = [
  {
    name: 'Ziad Shneikat',
    role: 'Managing Director & Co-Founder',
    bio: '15+ years in commodity trading across the MENA region. Leads strategic direction and institutional trade relationships for fertilizers, metals, and energy verticals.',
    initials: 'ZS',
    id: 'TR_CEO_01',
    accent: '#d4af37',
    tenure: 'Co-Founder · Est. 2009',
  },
  {
    name: 'Eyad Shneikat',
    role: 'Co-Founder & Head of Commercial',
    bio: 'Oversees procurement, supplier partnerships, and trade execution across all commodity verticals. Deep network across GCC buyers and MENA distributors.',
    initials: 'ES',
    id: 'TR_CMO_04',
    accent: '#60a5fa',
    tenure: 'Co-Founder · Est. 2009',
  },
  {
    name: 'Hani Shneikat',
    role: 'Founder',
    bio: 'Visionary behind Trilogy Trading LLC. Established the company in 2009 with a mission to connect MENA buyers with verified global commodity suppliers.',
    initials: 'HS',
    id: 'TR_FND_02',
    accent: '#d4af37',
    tenure: 'Founder · Est. 2009',
  },
  {
    name: 'Enad',
    role: 'Marketing Manager',
    bio: "Leads brand strategy, digital presence, and market communications across MENA. Drives Trilogy's visibility among industrial buyers and procurement professionals.",
    initials: 'EN',
    id: 'TR_MKT_05',
    accent: '#a78bfa',
    tenure: 'Marketing',
  },
  {
    name: 'Abd Alhadi',
    role: 'Logistics Manager',
    bio: 'Manages end-to-end freight operations, port coordination, and multimodal routing across MENA entry points including Aqaba, Jeddah, and Jebel Ali.',
    initials: 'AH',
    id: 'TR_OPS_08',
    accent: '#34d399',
    tenure: 'Logistics',
  },
  {
    name: 'Mustafaha Hussam',
    role: 'PR Manager',
    bio: 'Leads public relations strategy, media outreach, and stakeholder communications across MENA. Builds and maintains Trilogy\'s institutional reputation with partners, press, and industry bodies.',
    initials: 'MH',
    id: 'TR_PRM_09',
    accent: '#fb923c',
    tenure: 'Public Relations',
  },
]

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] as const },
})

/* ─── Showcase frame ────────────────────────────────────── */
function ShowcaseFrame({
  src, label, tag, delay = 0, className = '',
}: { src: string; label: string; tag: string; delay?: number; className?: string }) {
  return (
    <motion.div
      {...fadeUp(delay)}
      className={`relative overflow-hidden rounded-2xl border border-white/[0.06] group cursor-default ${className}`}
    >
      <img
        src={src}
        alt={label}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-navy-950/55 group-hover:bg-navy-950/35 transition-colors duration-500" />
      {/* Scan lines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.5) 2px, rgba(0,0,0,0.5) 3px)' }} />
      {/* Gold corner brackets */}
      {[
        'top-3 left-3 border-t border-l',
        'top-3 right-3 border-t border-r',
        'bottom-3 left-3 border-b border-l',
        'bottom-3 right-3 border-b border-r',
      ].map((cls, i) => (
        <div key={i} aria-hidden="true" className={`absolute w-4 h-4 ${cls}`} style={{ borderColor: 'var(--gold-30)' }} />
      ))}
      {/* Label bar */}
      <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-1 group-hover:translate-y-0 transition-transform duration-300 ease-out">
        <div className="absolute inset-0 bg-gradient-to-t from-[#04080f]/80 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <p className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/60 mb-1">{tag}</p>
          <p className="text-sm font-black text-white/85 tracking-tight leading-tight">{label}</p>
        </div>
      </div>
    </motion.div>
  )
}

/* ─── Ticker ────────────────────────────────────────────── */
const OFFICES = [
  { city: 'AMMAN', code: 'AMM', status: 'ONLINE', color: '#34d399' },
  { city: 'DUBAI', code: 'DXB', status: 'ONLINE', color: '#34d399' },
  { city: 'CAIRO', code: 'CAI', status: 'ACTIVE', color: '#34d399' },
  { city: 'RIYADH', code: 'RUH', status: 'SYNCING', color: '#d4af37' },
  { city: 'BAGHDAD', code: 'BGW', status: 'ONLINE', color: '#34d399' },
]

function OfficeTicker() {
  const items = [...OFFICES, ...OFFICES, ...OFFICES]
  const tickerRef = useRef<HTMLDivElement>(null)
  const inView = useInView(tickerRef, { once: false })
  const prefersReducedMotion = useReducedMotion()
  return (
    <div ref={tickerRef} className="h-10 bg-navy-900 border-b border-white/[0.04] overflow-hidden flex items-center relative">
      <div className="absolute left-0 w-20 h-full bg-gradient-to-r from-[#060b14] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 w-20 h-full bg-gradient-to-l from-[#060b14] to-transparent z-10 pointer-events-none" />
      <motion.div
        className="flex items-center gap-16 whitespace-nowrap px-8"
        animate={(!prefersReducedMotion && inView) ? { x: ['0%', '-33.33%'] } : {}}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
      >
        {items.map((o, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: o.color, boxShadow: `0 0 6px ${o.color}` }} />
            <span className="text-[0.6875rem] font-black uppercase tracking-[0.35em] text-white/65">{o.city}</span>
            <span className="text-[0.6875rem] font-mono" style={{ color: o.color, opacity: 0.6 }}>{o.status}</span>
            <span className="text-[0.6875rem] font-mono text-white/60">{o.code}</span>
          </div>
        ))}
      </motion.div>
    </div>
  )
}

/* ─── Main ──────────────────────────────────────────────── */
export default function About() {
  useStructuredData('/about')
  const { t } = useTranslation()
  const marketsRaw = t('about.markets_list', { returnObjects: true })
  const markets = Array.isArray(marketsRaw) ? marketsRaw : []
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end end'] })
  const wordmarkX = useTransform(scrollYProgress, [0, 1], [0, -120])

  return (
    <PageTransition>
      <div ref={containerRef} className="bg-navy-950 overflow-hidden">
        <SEO
          title="About | Trilogy Trading"
          description="Trilogy Trading LLC — founded in Amman, Jordan in 2009 — connects MENA buyers with verified global commodity suppliers. 15+ years of B2B trade, ISO 9001:2015 certified, SGS and Intertek inspected, serving 40+ countries."
          path="/about"
          dateModified="2025-01-15"
          authorUrl="https://trilogytradingllc.com/about"
        />

        <OfficeTicker />

        {/* ══════════════════════════════════════════════════
            HERO
        ══════════════════════════════════════════════════ */}
        <section aria-label="Trilogy Trading — company overview and key metrics" className="relative pt-28 pb-40 px-6 overflow-hidden">

          {/* Dot grid */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.025]"
            style={{
              backgroundImage: 'radial-gradient(circle, #d4af37 1px, transparent 1px)',
              backgroundSize: '56px 56px',
              maskImage: 'radial-gradient(ellipse at 60% 40%, black 20%, transparent 70%)',
            }}
          />
          {/* Ambient glow */}
          <div className="hidden md:block absolute top-0 right-1/4 w-[700px] h-[500px] rounded-full blur-[160px] pointer-events-none"
            style={{ background: 'radial-gradient(ellipse, var(--gold-05) 0%, transparent 70%)' }} />

          {/* Scrolling wordmark */}
          <motion.div
            style={{ x: wordmarkX }}
            className="absolute bottom-12 left-0 pointer-events-none select-none opacity-[0.012]"
          >
            <span className="text-[22vw] font-black leading-none tracking-tighter whitespace-nowrap text-white uppercase">
              TRILOGY TRADING LLC
            </span>
          </motion.div>

          <div className="max-w-7xl mx-auto relative z-10">
            {/* Badge */}
            <motion.div {...fadeUp(0)} className="mb-10">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-gold-400/15 bg-gold-400/[0.04]">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
                <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/80">{t('about.badge')}</span>
                <span className="w-px h-3 bg-white/10" />
                <span className="text-[0.6875rem] font-mono text-white/65 uppercase tracking-widest">EST. 2009</span>
              </div>
            </motion.div>

            {/* Two-column hero */}
            <div className="grid lg:grid-cols-[1fr_380px] gap-16 items-end">
              <motion.h1
                {...fadeUp(0.06)}
                className="font-black text-white leading-[0.88] tracking-tight"
                style={{ fontSize: 'clamp(54px, 9vw, 130px)' }}
              >
                {t('about.title1')}
                <br />
                <span className="italic text-gold-400">
                  {t('about.title2')}
                </span>
              </motion.h1>

              <motion.div {...fadeUp(0.14)} className="lg:pb-3 space-y-6">
                <p className="text-white/65 leading-relaxed text-base font-light">
                  {t('about.subtitle')}
                </p>
                <MagneticButton>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-3 px-7 py-3.5 rounded-xl text-black text-xs font-black uppercase tracking-[0.3em] transition hover:scale-105 rtl:flex-row-reverse"
                    style={{ background: 'var(--gradient-gold)' }}
                  >
                    {t('about.conversation_cta')}
                    <ArrowRight size={14} className="rtl-flip" />
                  </Link>
                </MagneticButton>
              </motion.div>
            </div>

            {/* Stats row */}
            <motion.div {...fadeUp(0.2)} className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-px bg-white/[0.04] rounded-2xl overflow-hidden border border-white/[0.04]">
              {STATS.map((s, idx) => (
                <div key={s.label} className="flex flex-col items-center justify-center py-7 px-6 bg-navy-950 hover:bg-[#070d1a] transition-colors duration-300">
                  <span className="text-3xl font-black font-mono text-white tracking-tight mb-1">{s.value}</span>
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/65">{t(`stats.${['years','countries','projects','satisfaction'][idx]}`, s.label)}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            MANDATE
        ══════════════════════════════════════════════════ */}
        <section aria-label="Company mandate — what Trilogy Trading does and why" className="section-lazy py-28 px-6 bg-navy-900 border-t border-white/[0.04]">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-start">

            {/* Left */}
            <div>
              <div className="flex items-center gap-3 mb-6 rtl:flex-row-reverse">
                <div className="h-px w-8 bg-gold-400/30" />
                <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.4em] text-gold-400/50">MANDATE — 01</span>
              </div>
              <h2
                className="font-black text-white tracking-tight leading-[0.9] mb-10"
                style={{ fontSize: 'clamp(40px, 5.5vw, 76px)' }}
              >
                {t('about.mandate_title1')}{' '}
                <span className="text-gold-400">
                  {t('about.mandate_title2')}
                </span>{' '}
                {t('about.mandate_title3')}
              </h2>

              <div className="space-y-5">
                {[t('about.mandate_p1'), t('about.mandate_p2')].map((p, i) => (
                  <motion.div
                    key={i}
                    {...fadeUp(i * 0.1)}
                    className="relative p-7 rounded-2xl border border-white/[0.05] bg-navy-950 hover:border-gold-400/15 transition duration-500 group overflow-hidden"
                  >
                    <div className="absolute top-5 right-5 rtl:right-auto rtl:left-5 text-[64px] font-black leading-none text-white/[0.025] select-none pointer-events-none">
                      {String(i + 1).padStart(2, '0')}
                    </div>
                    <p className="text-white/60 leading-relaxed text-base font-light relative z-10 group-hover:text-white/65 transition-colors duration-500">{p}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right — quote panel */}
            <motion.div {...fadeUp(0.15)} className="relative">
              <div
                className="relative rounded-[2rem] p-10 overflow-hidden"
                style={{
                  background: '#070d1b',
                  border: '1px solid var(--gold-12)',
                  boxShadow: '0 32px 80px rgba(0,0,0,0.5)',
                }}
              >
                <div className="absolute inset-0 pointer-events-none"
                  style={{ background: 'radial-gradient(100% 100% at 0% 0%, var(--gold-06) 0%, transparent 60%)' }} />

                <Landmark size={32} className="text-gold-400/30 mb-8" />

                <blockquote
                  className="font-black italic text-white/75 leading-[1.1] mb-10 tracking-tight"
                  style={{ fontSize: 'clamp(22px, 3vw, 38px)' }}
                >
                  &ldquo;{t('about.quote')}&rdquo;
                </blockquote>

                <div className="flex items-center gap-4 mb-10">
                  <div className="w-px h-10 bg-gold-400/25" />
                  <div>
                    <p className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/65 mb-1">
                      CEO, Trilogy Trading LLC · Est. 2009
                    </p>
                    <p className="text-sm font-black text-gold-400 uppercase tracking-widest">
                      Ziad Shneikat · Co-Founder · Est. 2009
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {['ISO 9001:2015', 'SGS Inspected', 'UCP 600', '40+ Countries'].map(cert => (
                    <span key={cert} className="px-3 py-1.5 rounded-lg border border-gold-400/[0.15] bg-gold-400/[0.04] text-[0.6875rem] font-black uppercase tracking-[0.15em] text-gold-400/70">
                      {cert}
                    </span>
                  ))}
                </div>
              </div>

              {/* Floating badge */}
              <div
                className="absolute -bottom-6 -right-6 rtl:-right-auto rtl:-left-6 hidden xl:flex flex-col items-center justify-center w-28 h-28 rounded-[1.5rem] rotate-6 hover:rotate-0 transition-transform duration-700 cursor-default select-none"
                style={{ background: 'var(--gradient-gold)', boxShadow: '0 16px 40px var(--gold-30)' }}
              >
                <Building2 size={22} className="text-black mb-2" />
                <p className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-black/80 text-center leading-tight">ISO 9001<br />Certified</p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            EPC+F & BOT — beyond commodity trading
        ══════════════════════════════════════════════════ */}
        <section aria-label="EPC+F and BOT strategic project capabilities" className="section-lazy py-28 px-6 bg-navy-950 border-t border-white/[0.04] overflow-hidden relative">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 80% 50%, var(--gold-04) 0%, transparent 55%)' }}
          />
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="grid lg:grid-cols-[1fr_1fr] gap-16 items-center">
              {/* Left */}
              <div>
                <motion.div {...fadeUp(0)}>
                  <div className="flex items-center gap-3 mb-8 rtl:flex-row-reverse">
                    <div className="h-px w-8 bg-gold-400/30" />
                    <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.4em] text-gold-400/50">BEYOND COMMODITY TRADING — 03</span>
                  </div>
                  <h2
                    className="font-black text-white tracking-tight leading-[0.9] mb-8"
                    style={{ fontSize: 'clamp(2.5rem, 5vw, 5rem)' }}
                  >
                    EPC+F &amp;{' '}
                    <span className="italic text-gold-400">BOT</span>
                    <br />Projects
                  </h2>
                  <p className="text-white/55 text-base font-light leading-[1.8] mb-8 max-w-lg">
                    Beyond commodity supply, Trilogy Trading delivers integrated Engineering, Procurement, Construction + Finance (EPC+F) and Build-Operate-Transfer (BOT) solutions — connecting governments, investors, and technical partners for large-scale infrastructure across energy, water, logistics, and urban development.
                  </p>
                  <MagneticButton>
                    <Link
                      to="/projects"
                      className="group inline-flex items-center gap-3 px-8 py-3.5 rounded-xl text-black text-xs font-black uppercase tracking-[0.3em] transition hover:scale-105"
                      style={{ background: 'var(--gradient-gold)' }}
                    >
                      View EPC+F &amp; BOT Projects
                      <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform duration-300" />
                    </Link>
                  </MagneticButton>
                </motion.div>
              </div>
              {/* Right — sector grid */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Energy & Power',      sub: 'Solar · Hybrid · Grid',           accent: '234,179,8'  },
                  { label: 'Water & Utilities',    sub: 'Desalination · Treatment',        accent: '96,165,250' },
                  { label: 'Infrastructure',       sub: 'Ports · Smart Cities · Corridors', accent: '212,175,55' },
                  { label: 'Telecommunications',  sub: 'Fiber · Data Centers · Digital',  accent: '52,211,153' },
                  { label: 'Reconstruction',       sub: 'Recovery · Rehabilitation',        accent: '251,146,60' },
                  { label: 'Industrial Zones',     sub: 'Manufacturing · Logistics Hubs',  accent: '212,175,55' },
                ].map((s, i) => (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.65, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    className="group flex flex-col gap-2 p-5 rounded-xl border border-white/[0.06] bg-navy-900/60 hover:border-white/[0.12] transition-[border-color] duration-500 cursor-default"
                  >
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: `rgba(${s.accent},0.7)` }} />
                    <span className="text-sm font-black text-white/80 tracking-tight leading-snug">{s.label}</span>
                    <span className="text-[0.6875rem] font-black uppercase tracking-[0.18em] text-white/35">{s.sub}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            IMAGE SHOWCASE
        ══════════════════════════════════════════════════ */}
        <section aria-label="Operations in the field — port, logistics, and sourcing" className="section-lazy py-20 px-6 bg-navy-950 relative overflow-hidden">
          {/* Dot grid */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.022]"
            style={{
              backgroundImage: 'radial-gradient(circle, var(--gold-70) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />

          <div className="max-w-7xl mx-auto relative z-10">
            {/* Header */}
            <motion.div
              {...fadeUp(0)}
              className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10"
            >
              <div>
                <div className="flex items-center gap-3 mb-4 rtl:flex-row-reverse">
                  <div className="h-px w-8 bg-gold-400/30" />
                  <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.4em] text-gold-400/50">IN THE FIELD — 02</span>
                </div>
                <h2
                  className="font-black text-white tracking-tight leading-[0.92]"
                  style={{ fontSize: 'clamp(36px, 5vw, 68px)' }}
                >
                  {t('about.operations_heading')}<br />
                  <span className="italic text-gold-400">
                    {t('about.operations_subheading')}
                  </span>
                </h2>
              </div>
              <p className="hidden lg:block text-white/65 text-sm font-light max-w-xs text-right rtl:text-left leading-relaxed">
                {t('about.operations_desc')}
              </p>
            </motion.div>

            {/* Mobile: 2-col image pair */}
            <div className="md:hidden grid grid-cols-2 gap-3" style={{ height: 280 }}>
              <ShowcaseFrame src="/hero/port.webp" label="Port Operations" tag="AQABA · JORDAN" delay={0} />
              <ShowcaseFrame src="/hero/ship-front.webp" label="Maritime Freight" tag="RED SEA CORRIDOR" delay={0.06} />
            </div>

            {/* Mosaic grid — 12 col × 2 row */}
            <div className="hidden md:grid grid-cols-12 grid-rows-2 gap-3" style={{ height: 'clamp(320px, 45vw, 580px)' }}>
              {/* Left — tall portrait */}
              <ShowcaseFrame
                className="col-span-4 row-span-2"
                src="/hero/port.webp"
                label="Port Operations"
                tag="AQABA · JORDAN"
                delay={0}
              />
              {/* Top centre */}
              <ShowcaseFrame
                className="col-span-5 row-span-1"
                src="/hero/ship-front.webp"
                label="Maritime Freight"
                tag="RED SEA CORRIDOR"
                delay={0.06}
              />
              {/* Top right */}
              <ShowcaseFrame
                className="col-span-3 row-span-1"
                src="/hero/farm.webp"
                label="Agri-Input Sourcing"
                tag="ORIGIN SUPPLY"
                delay={0.1}
              />
              {/* Bottom centre */}
              <ShowcaseFrame
                className="col-span-3 row-span-1"
                src="/hero/warehouse.webp"
                label="Storage & QC"
                tag="SGS SUPERVISED"
                delay={0.14}
              />
              {/* Bottom right */}
              <ShowcaseFrame
                className="col-span-5 row-span-1"
                src="/hero/mining.webp"
                label="Mineral Extraction"
                tag="BULK COMMODITIES"
                delay={0.18}
              />
            </div>

            {/* Bottom strip — secondary images */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3" style={{ height: 'clamp(100px, 13vw, 160px)' }}>
              <ShowcaseFrame src="/hero/construction.webp" label="Construction Materials" tag="MENA PROJECTS" delay={0.22} />
              <ShowcaseFrame src="/hero/sulphur.webp" label="Sulphur — Iraqi Origin" tag="BASRAH · IRAQ" delay={0.26} />
              <ShowcaseFrame className="hidden sm:block" src="/hero/deal.webp" label="Trade & Finance" tag="LC · SBLC · TT" delay={0.3} />
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            VALUES
        ══════════════════════════════════════════════════ */}
        <section aria-label="Institutional values — integrity, precision, reach, speed" className="section-lazy py-28 px-6">
          <div className="max-w-7xl mx-auto">

            <motion.div {...fadeUp(0)} className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 pb-8 border-b border-white/[0.04]">
              <div>
                <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.4em] text-gold-400/45 block mb-3">ETHOS — 02</span>
                <h2
                  className="font-black text-white uppercase tracking-tight leading-none"
                  style={{ fontSize: 'clamp(36px, 5vw, 68px)' }}
                >
                  {t('about.values_title1')}<br />
                  <span className="text-gold-400">
                    {t('about.values_title2')}
                  </span>
                </h2>
              </div>
              <p className="text-white/65 max-w-sm font-light text-base leading-relaxed lg:text-right rtl:lg:text-left">
                {t('about.values_subtitle')}
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {VALUE_KEYS.map((key, idx) => {
                const Icon = VALUE_ICONS[idx]
                const col = VALUE_COLORS[idx]
                return (
                  <motion.div
                    key={key}
                    {...fadeUp(idx * 0.08)}
                    className="group relative flex flex-col gap-6 p-8 rounded-[1.5rem] border transition duration-500 cursor-default overflow-hidden"
                    style={{
                      background: '#060c18',
                      borderColor: 'rgba(255,255,255,0.05)',
                    }}
                    whileHover={{
                      borderColor: col.border,
                    }}
                  >
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center transition duration-500"
                      style={{ background: col.faint, border: `1px solid ${col.border}` }}
                    >
                      <Icon size={18} style={{ color: col.accent, opacity: 0.85 }} />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-white/85 mb-2 tracking-tight group-hover:text-white transition-colors duration-300">
                        {t(`about.values.${key}.title`)}
                      </h3>
                      <p className="text-sm text-white/55 leading-relaxed font-light group-hover:text-white/70 transition-colors duration-500">
                        {t(`about.values.${key}.desc`)}
                      </p>
                    </div>
                    <div className="mt-auto pt-5 border-t border-white/[0.04]">
                      <span className="text-[0.6875rem] font-black uppercase tracking-[0.28em]" style={{ color: col.accent, opacity: 0.35 }}>
                        {VALUE_CREDENTIALS[idx]}
                      </span>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            LEADERSHIP
        ══════════════════════════════════════════════════ */}
        <section aria-label="Leadership team — CEO, Head of Commercial, Head of Logistics" className="section-lazy py-28 px-6 bg-navy-900 border-t border-white/[0.04]">
          <div className="max-w-7xl mx-auto">

            <motion.div {...fadeUp(0)} className="text-center mb-16">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-gold-400/15 bg-gold-400/[0.04] mb-6">
                <Users size={12} className="text-gold-400/70" />
                <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/70">{t('about.team_badge')}</span>
              </div>
              <h2
                className="font-black text-white tracking-tight leading-none mb-4"
                style={{ fontSize: 'clamp(36px, 5vw, 68px)' }}
              >
                <span className="italic text-gold-400">
                  {t('about.team_title1')}{' '}
                </span>
                {t('about.team_title2')}
              </h2>
              <p className="text-white/65 text-sm max-w-md mx-auto font-light leading-relaxed">
                {t('about.team_subtitle')}
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {TEAM.map((member, idx) => (
                <motion.article
                  key={member.name}
                  id={member.id.toLowerCase()}
                  {...fadeUp(idx * 0.1)}
                  className="group relative flex flex-col gap-7 p-8 rounded-[1.75rem] border border-white/[0.06] bg-navy-950 hover:border-white/[0.1] transition duration-500 overflow-hidden"
                  itemScope
                  itemType="https://schema.org/Person"
                >
                  {/* Watermark initials */}
                  <div
                    aria-hidden="true"
                    className="absolute top-4 right-5 rtl:right-auto rtl:left-5 text-[80px] font-black leading-none select-none pointer-events-none italic"
                    style={{ color: member.accent, opacity: 0.04 }}
                  >
                    {member.initials}
                  </div>

                  {/* Avatar + meta */}
                  <div className="flex items-center gap-5">
                    <div
                      className="relative w-[60px] h-[60px] rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-500 group-hover:scale-105"
                      style={{
                        background: `linear-gradient(135deg, ${member.accent}18, ${member.accent}08)`,
                        border: `1px solid ${member.accent}30`,
                      }}
                      aria-hidden="true"
                    >
                      <span className="text-lg font-black" style={{ color: member.accent, opacity: 0.8 }}>
                        {member.initials}
                      </span>
                    </div>
                    <div>
                      <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.3em] block mb-1" style={{ color: member.accent, opacity: 0.45 }}>
                        {member.id}
                      </span>
                      <h3
                        className="text-base font-black text-white/85 leading-tight tracking-tight group-hover:text-white transition-colors duration-300"
                        itemProp="name"
                      >
                        <a
                          rel="author"
                          href={`/about#${member.id.toLowerCase()}`}
                          className="hover:text-gold-400 transition-colors duration-300"
                          aria-label={`${member.name} — ${member.role} at Trilogy Trading LLC`}
                        >
                          {member.name}
                        </a>
                      </h3>
                    </div>
                  </div>

                  {/* Role */}
                  <div className="h-px bg-white/[0.05]" />
                  <div>
                    <p
                      className="text-[0.6875rem] font-black uppercase tracking-[0.3em] mb-3"
                      style={{ color: member.accent, opacity: 0.55 }}
                      itemProp="jobTitle"
                    >
                      {member.role}
                    </p>
                    <p
                      className="text-sm text-white/65 leading-relaxed font-light group-hover:text-white/65 transition-colors duration-500"
                      itemProp="description"
                    >
                      {member.bio}
                    </p>
                    <meta itemProp="worksFor" content="Trilogy Supplies Commercial Agencies Trading LLC" />
                  </div>

                  {/* Footer */}
                  <div className="mt-auto flex items-center gap-2">
                    <Check size={11} className="text-emerald-400/60" aria-hidden="true" />
                    <span className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-white/60">
                      {member.tenure}
                    </span>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            TIMELINE
        ══════════════════════════════════════════════════ */}
        <section aria-label="Company history — milestones from 2009 to 2026" className="section-lazy py-28 px-6 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none opacity-[0.015]"
            style={{
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
              backgroundSize: '80px 80px',
            }}
          />

          <div className="max-w-4xl mx-auto relative z-10">

            <motion.div {...fadeUp(0)} className="text-center mb-20">
              <div className="flex items-center justify-center gap-3 mb-5">
                <Landmark size={16} className="text-gold-400/40" />
                <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.4em] text-gold-400/40">RECORD LOG — 03</span>
              </div>
              <h2
                className="font-black text-white tracking-tight leading-none"
                style={{ fontSize: 'clamp(36px, 5vw, 68px)' }}
              >
                {t('about.history_prefix')}{' '}
                <span className="italic text-gold-400">
                  {t('about.history_title2')}
                </span>
              </h2>
            </motion.div>

            {/* Timeline */}
            <div className="relative">
              {/* Center line */}
              <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 hidden md:block"
                style={{ background: 'linear-gradient(to bottom, transparent, var(--gold-15) 10%, var(--gold-15) 90%, transparent)' }} />

              <div className="space-y-16">
                {MILESTONE_YEARS.map((year, idx) => {
                  const isLeft = idx % 2 === 0
                  return (
                    <motion.div
                      key={year}
                      {...fadeUp(idx * 0.07)}
                      className={`relative grid md:grid-cols-[1fr_64px_1fr] gap-0 items-center group ${isLeft ? '' : 'md:[&>:first-child]:order-3 md:[&>:last-child]:order-1'}`}
                    >
                      {/* Text */}
                      <div className={`md:pr-10 rtl:md:pl-10 rtl:md:pr-0 ${isLeft ? '' : 'md:pl-10 md:pr-0 md:text-right rtl:md:pl-0 rtl:md:pr-10 rtl:md:text-left'}`}>
                        <p className="text-lg font-black text-white/80 mb-1.5 tracking-tight group-hover:text-white transition-colors duration-300">
                          {t(`about.milestones.${year}.event`)}
                        </p>
                        <p className="text-sm text-white/65 leading-relaxed font-light group-hover:text-white/60 transition-colors duration-500">
                          {t(`about.milestones.${year}.detail`)}
                        </p>
                      </div>

                      {/* Year node */}
                      <div className="hidden md:flex flex-col items-center">
                        <div
                          className="w-14 h-14 rounded-full flex items-center justify-center z-10 relative shrink-0"
                          style={{
                            background: '#060b14',
                            border: '1px solid var(--gold-25)',
                            boxShadow: '0 0 24px var(--gold-08)',
                          }}
                        >
                          <span className="text-xs font-black font-mono text-gold-400/70">{year.slice(2)}</span>
                        </div>
                      </div>

                      {/* Year label on mobile + right side content */}
                      <div className={`md:pl-10 rtl:md:pr-10 rtl:md:pl-0 ${isLeft ? '' : 'md:pr-10 md:pl-0 rtl:md:pr-0 rtl:md:pl-10'}`}>
                        <div className="inline-flex items-center gap-2">
                          <span
                            className="text-2xl font-black font-mono text-white/60 group-hover:text-gold-400/25 transition-colors duration-500"
                          >
                            {year}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            FOOTPRINT
        ══════════════════════════════════════════════════ */}
        <section aria-label="Geographic footprint — active trade markets across MENA" className="section-lazy py-28 px-6 bg-navy-900 border-t border-white/[0.04]">
          <div className="max-w-7xl mx-auto">

            <motion.div {...fadeUp(0)} className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
              <div>
                <div className="flex items-center gap-3 mb-4 rtl:flex-row-reverse">
                  <Globe size={14} className="text-gold-400/40" />
                  <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.4em] text-gold-400/40">FOOTPRINT MAP — 04</span>
                </div>
                <h2
                  className="font-black text-white tracking-tight leading-none"
                  style={{ fontSize: 'clamp(36px, 5vw, 68px)' }}
                >
                  {t('about.footprint_title1')}{' '}
                  <span
                    className="italic text-gold-400"
                  >
                    {t('about.footprint_title2')}
                  </span>
                </h2>
              </div>
              <p className="text-white/65 text-sm max-w-xs font-light leading-relaxed">
                {t('about.footprint_desc')}
              </p>
            </motion.div>

            <motion.div {...fadeUp(0.1)} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-20">
              {markets.map((m, i) => (
                <motion.div
                  key={m}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04, duration: 0.5 }}
                  className="group flex items-center gap-2.5 px-4 py-3.5 rounded-xl border border-white/[0.05] bg-navy-950 hover:border-gold-400/20 hover:bg-gold-400/[0.03] transition duration-300 cursor-default"
                >
                  <MapPin size={10} className="text-gold-400/30 group-hover:text-gold-400/60 transition-colors shrink-0" />
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-white/65 group-hover:text-white/60 transition-colors duration-300">{m}</span>
                </motion.div>
              ))}
            </motion.div>

            {/* CTA panel */}
            <motion.div
              {...fadeUp(0.15)}
              className="relative rounded-[2rem] overflow-hidden p-14 md:p-20 text-center"
              style={{
                background: 'linear-gradient(135deg, #070d1b 0%, #060a14 100%)',
                border: '1px solid var(--gold-10)',
                boxShadow: '0 40px 120px rgba(0,0,0,0.5)',
              }}
            >
              <div className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(100% 100% at 100% 100%, var(--gold-06) 0%, transparent 60%)' }} />
              <div className="absolute top-0 left-1/4 right-1/4 h-px"
                style={{ background: 'linear-gradient(90deg, transparent, var(--gold-35), transparent)' }} />

              <div className="relative z-10">
                <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/40 block mb-6">{t('about.open_a_trade')}</span>
                <h3
                  className="font-black text-white tracking-tight leading-none mb-6"
                  style={{ fontSize: 'clamp(32px, 5vw, 72px)' }}
                >
                  {t('about.cta_title1')}<br />
                  <span className="text-gold-400">
                    {t('about.cta_title2')}
                  </span>
                </h3>
                <p className="text-white/65 text-base font-light max-w-md mx-auto leading-relaxed mb-10">
                  {t('about.cta_subtitle')}
                </p>
                <MagneticButton>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl text-black text-[0.6875rem] font-black uppercase tracking-[0.3em] transition hover:scale-105"
                    style={{
                      background: 'var(--gradient-gold)',
                      boxShadow: '0 12px 40px var(--gold-20)',
                    }}
                  >
                    {t('about.cta_button')}
                    <ArrowRight size={16} />
                  </Link>
                </MagneticButton>
              </div>
            </motion.div>
          </div>
        </section>

      </div>
    </PageTransition>
  )
}
