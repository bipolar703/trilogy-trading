import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import SEO from '@/components/SEO'
import PageTransition from '@/components/PageTransition'
import MagneticButton from '@/components/MagneticButton'
import { useStructuredData } from '@/hooks/useStructuredData'
import {
  ArrowRight,
  Building2,
  Zap,
  Droplets,
  Network,
  RotateCcw,
  Globe2,
  TrendingUp,
  Handshake,
  ShieldCheck,
  Layers,
  ChevronRight,
} from 'lucide-react'

/* ─── Animation helper ─────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] as const },
})

/* ─── Ticker data ──────────────────────────────────────── */
const TICKER_SECTORS = [
  { label: 'Energy & Power',     code: 'NRG', color: '#eab308' },
  { label: 'Water & Utilities',  code: 'H2O', color: '#60a5fa' },
  { label: 'Infrastructure',     code: 'INF', color: '#d4af37' },
  { label: 'Telecommunications', code: 'TEL', color: '#34d399' },
  { label: 'Reconstruction',     code: 'REC', color: '#fb923c' },
  { label: 'Industrial Zones',   code: 'IND', color: '#a78bfa' },
]

/* ─── EPC+F capabilities ────────────────────────────────── */
const EPCF_CAPABILITIES = [
  {
    num: '01',
    title: 'Project Development & Structuring',
    items: [
      'Feasibility studies and project evaluation',
      'Commercial and technical coordination',
      'Financial modeling and investment structuring',
      'Public-private partnership support',
      'International consortium development',
    ],
    accent: '212,175,55',
  },
  {
    num: '02',
    title: 'Procurement & Supply Chain',
    items: [
      'Global sourcing and supplier coordination',
      'Industrial equipment procurement',
      'Strategic commodity sourcing',
      'Logistics and international trade facilitation',
      'Customs and supply chain coordination',
    ],
    accent: '96,165,250',
  },
  {
    num: '03',
    title: 'Construction Coordination',
    items: [
      'Coordination with international EPC contractors',
      'Infrastructure project management support',
      'Technical supervision partnerships',
      'Multi-country operational coordination',
      'Turnkey project facilitation',
    ],
    accent: '52,211,153',
  },
  {
    num: '04',
    title: 'Financing & Investment',
    items: [
      'Investor engagement and financial partnerships',
      'Export financing coordination',
      'Development finance support',
      'Private and institutional investment facilitation',
      'Structured financing solutions',
    ],
    accent: '251,146,60',
  },
]

/* ─── BOT sectors ────────────────────────────────────────── */
const BOT_SECTORS = [
  {
    icon: Zap,
    title: 'Energy & Power Generation',
    items: ['Renewable energy projects', 'Solar and hybrid power plants', 'Grid infrastructure development', 'Energy storage systems'],
    accent: '234,179,8',
    bg: 'from-[#0c0b03] to-[#120f04]',
    glow: '234,179,8',
  },
  {
    icon: Droplets,
    title: 'Water & Utilities',
    items: ['Desalination plants', 'Water treatment facilities', 'Wastewater infrastructure', 'Smart utility systems'],
    accent: '96,165,250',
    bg: 'from-[#040810] to-[#060c1a]',
    glow: '96,165,250',
  },
  {
    icon: Building2,
    title: 'Infrastructure & Urban Development',
    items: ['Smart cities', 'Transportation infrastructure', 'Industrial zones & economic corridors', 'Ports and logistics hubs'],
    accent: '212,175,55',
    bg: 'from-[#0a0902] to-[#100c03]',
    glow: '212,175,55',
  },
  {
    icon: Network,
    title: 'Telecommunications & Digital',
    items: ['Fiber and communication networks', 'Data centers', 'Smart infrastructure technologies', 'Digital transformation projects'],
    accent: '52,211,153',
    bg: 'from-[#030c0d] to-[#060f10]',
    glow: '52,211,153',
  },
  {
    icon: RotateCcw,
    title: 'Reconstruction & Development',
    items: ['Post-conflict reconstruction programs', 'Integrated housing and urban redevelopment', 'Sustainable infrastructure initiatives', 'Economic recovery and industrial rehabilitation'],
    accent: '251,146,60',
    bg: 'from-[#0c0703] to-[#120a04]',
    glow: '251,146,60',
  },
]

/* ─── Why Trilogy pillars ────────────────────────────────── */
const WHY_PILLARS = [
  { icon: Globe2,      title: 'International Network',   desc: 'Deep regional connections across the Middle East, Africa, Asia, and global markets.',                                         stat: '40+ Countries'  },
  { icon: Layers,      title: 'Project Coordination',    desc: 'Ability to orchestrate complex initiatives involving multiple international stakeholders.',                                    stat: '500+ Projects'  },
  { icon: TrendingUp,  title: 'Commercial & Financial',  desc: 'Trade, investment, logistics, procurement, and financing within one strategic framework.',                                    stat: 'EPC+F Model'    },
  { icon: ShieldCheck, title: 'Sustainable Vision',      desc: 'Projects aligned with economic growth, sustainability, innovation, and long-term development.',                               stat: 'BOT Structure'  },
  { icon: Handshake,   title: 'Multi-Sector Experience', desc: 'Infrastructure, industrial, energy, trade, logistics, reconstruction, and development sectors.',                              stat: '10+ Sectors'    },
]

/* ─── Chinese & International partner data ──────────────── */
const CHINESE_PARTNERS = [
  'Large state-owned EPC contractors',
  'EPC & engineering conglomerates',
  'Infrastructure & civil engineering companies',
  'Renewable energy developers & manufacturers',
  'Power generation & grid solution providers',
  'Water treatment & desalination technology',
  'Industrial manufacturing groups',
  'Telecommunications & smart infrastructure',
  'Mining & heavy industry contractors',
  'Export-oriented equipment suppliers',
]

const GLOBAL_SPECIALISTS = [
  { sector: 'Energy & Renewable Technologies',         accent: '234,179,8'  },
  { sector: 'Oil, Gas & Petrochemical Infrastructure', accent: '251,146,60' },
  { sector: 'Water, Desalination & Environmental',     accent: '96,165,250' },
  { sector: 'Smart Cities & Digital Infrastructure',   accent: '52,211,153' },
  { sector: 'Logistics, Ports & Transportation',       accent: '212,175,55' },
  { sector: 'Industrial Zones & Economic Development', accent: '167,139,250' },
  { sector: 'Reconstruction & Post-Conflict',          accent: '251,146,60' },
]

/* ─── EBC model pillars ──────────────────────────────────── */
const EBC_PILLARS = [
  {
    code: 'E',
    title: 'Engineering',
    desc: 'Design and technical development — feasibility studies, specifications, and engineering oversight from concept to delivery.',
    accent: '212,175,55',
  },
  {
    code: 'B',
    title: 'Business',
    desc: 'Structuring, investment coordination, and commercial planning — connecting financing with project viability and stakeholder alignment.',
    accent: '96,165,250',
  },
  {
    code: 'C',
    title: 'Construction',
    desc: 'Execution and project delivery — coordinating international contractors, timelines, and turnkey completion at scale.',
    accent: '52,211,153',
  },
]

/* ─── Sector ticker ──────────────────────────────────────── */
function SectorTicker() {
  const items = [...TICKER_SECTORS, ...TICKER_SECTORS, ...TICKER_SECTORS]
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: false })
  const prefersReducedMotion = useReducedMotion()

  return (
    <div ref={ref} className="h-10 bg-navy-900 border-b border-white/[0.04] overflow-hidden flex items-center relative">
      <div className="absolute left-0 w-20 h-full bg-gradient-to-r from-[#060b14] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 w-20 h-full bg-gradient-to-l from-[#060b14] to-transparent z-10 pointer-events-none" />
      <motion.div
        className="flex items-center gap-14 whitespace-nowrap px-8"
        animate={(!prefersReducedMotion && inView) ? { x: ['0%', '-33.33%'] } : {}}
        transition={{ duration: 38, repeat: Infinity, ease: 'linear' }}
      >
        {items.map((s, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: s.color, boxShadow: `0 0 6px ${s.color}` }} />
            <span className="text-[0.6875rem] font-black uppercase tracking-[0.35em] text-white/60">{s.label}</span>
            <span className="text-[0.6875rem] font-mono text-white/30">{s.code}</span>
          </div>
        ))}
      </motion.div>
    </div>
  )
}

/* ─── Capability card ────────────────────────────────────── */
function CapabilityCard({ cap, index }: { cap: typeof EPCF_CAPABILITIES[0]; index: number }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.85, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ borderColor: `rgba(${cap.accent},0.28)` }}
      className="group relative flex flex-col gap-7 p-8 rounded-[1.5rem] border overflow-hidden cursor-default"
      style={{ background: '#060c18', borderColor: 'rgba(255,255,255,0.05)' }}
    >
      {/* Top shimmer */}
      <div
        className="absolute top-0 left-8 right-8 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-700"
        style={{ background: `linear-gradient(90deg, transparent, rgba(${cap.accent},0.55), transparent)` }}
      />
      {/* Watermark number */}
      <div
        aria-hidden="true"
        className="absolute top-2 right-4 text-[100px] font-black leading-none select-none pointer-events-none italic"
        style={{ color: `rgba(${cap.accent},0.04)` }}
      >
        {cap.num}
      </div>
      {/* Corner radial glow */}
      <div
        className="absolute top-0 right-0 w-48 h-48 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{ background: `radial-gradient(circle at 100% 0%, rgba(${cap.accent},0.07) 0%, transparent 70%)` }}
      />

      <div className="flex items-start justify-between">
        <span
          className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.35em]"
          style={{ color: `rgba(${cap.accent},0.55)` }}
        >
          {cap.num}
        </span>
        <div
          className="w-2 h-2 rounded-full shrink-0 mt-1.5 opacity-35 group-hover:opacity-100 transition-opacity duration-500"
          style={{ background: `rgb(${cap.accent})` }}
        />
      </div>

      <h3 className="text-xl font-black text-white/85 tracking-tight leading-tight group-hover:text-white transition-colors duration-300 relative z-10">
        {cap.title}
      </h3>

      <ul className="space-y-3 flex-1 relative z-10">
        {cap.items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-sm text-white/50 font-light leading-snug">
            <ChevronRight size={11} className="mt-0.5 shrink-0" style={{ color: `rgba(${cap.accent},0.55)` }} />
            {item}
          </li>
        ))}
      </ul>

      {/* Bottom slide-in accent bar */}
      <div className="relative h-px overflow-hidden">
        <div
          className="absolute inset-0 -translate-x-full group-hover:translate-x-0 transition-transform duration-700 ease-out"
          style={{ background: `linear-gradient(90deg, rgba(${cap.accent},0.45), transparent)` }}
        />
      </div>

      {/* Inset glow */}
      <div
        className="absolute inset-0 rounded-[1.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{ boxShadow: `inset 0 0 80px rgba(${cap.accent},0.03)` }}
      />
    </motion.div>
  )
}

/* ─── BOT sector card ────────────────────────────────────── */
function BotCard({ sector, index }: { sector: typeof BOT_SECTORS[0]; index: number }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const Icon = sector.icon

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.85, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ borderColor: `rgba(${sector.glow},0.22)` }}
      className={`group relative flex flex-col gap-6 p-8 rounded-[1.5rem] border overflow-hidden cursor-default bg-gradient-to-br ${sector.bg}`}
      style={{ borderColor: 'rgba(255,255,255,0.05)' }}
    >
      {/* Gold corner brackets */}
      {[
        'top-3 left-3 border-t border-l',
        'top-3 right-3 border-t border-r',
        'bottom-3 left-3 border-b border-l',
        'bottom-3 right-3 border-b border-r',
      ].map((cls, i) => (
        <div
          key={i}
          aria-hidden="true"
          className={`absolute w-3 h-3 ${cls} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
          style={{ borderColor: `rgba(${sector.glow},0.45)` }}
        />
      ))}

      {/* Background radial glow */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.06] group-hover:opacity-[0.14] transition-opacity duration-700"
        style={{ background: `radial-gradient(ellipse at 25% 75%, rgba(${sector.glow},1) 0%, transparent 60%)` }}
      />

      {/* Top shimmer */}
      <div
        className="absolute top-0 left-4 right-4 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-700"
        style={{ background: `linear-gradient(90deg, transparent, rgba(${sector.glow},0.45), transparent)` }}
      />

      {/* Icon */}
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-500"
        style={{
          background: `rgba(${sector.accent},0.08)`,
          border: `1px solid rgba(${sector.accent},0.22)`,
        }}
      >
        <Icon size={20} style={{ color: `rgba(${sector.accent},0.85)` }} />
      </div>

      <div className="flex-1 relative z-10">
        <h3 className="text-lg font-black text-white/90 mb-4 tracking-tight leading-tight group-hover:text-white transition-colors duration-300">
          {sector.title}
        </h3>
        <ul className="space-y-2.5">
          {sector.items.map((item) => (
            <li key={item} className="flex items-center gap-2.5 text-sm text-white/50 font-light">
              <span className="w-1 h-1 rounded-full shrink-0" style={{ background: `rgba(${sector.accent},0.55)` }} />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  )
}

/* ─── Main page ──────────────────────────────────────────── */
export default function Projects() {
  useStructuredData('/projects')
  const { t } = useTranslation()
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end end'] })
  const wordmarkX = useTransform(scrollYProgress, [0, 1], [0, -120])

  return (
    <PageTransition>
      <div ref={containerRef} className="min-h-screen bg-navy-950 overflow-hidden">
        <SEO
          title="EPC+F & BOT Strategic Projects"
          description="Trilogy Trading LLC delivers integrated EPC+F and BOT project solutions across energy, water, infrastructure, and reconstruction in the Middle East, Africa, and global markets."
          path="/projects"
          keywords="EPC+F projects, BOT infrastructure, project finance Middle East, engineering procurement construction, turnkey projects, desalination, renewable energy, reconstruction"
          dateModified="2026-05-19"
        />

        <SectorTicker />

        {/* ══════════════════════════════════════════════════
            HERO
        ══════════════════════════════════════════════════ */}
        <section aria-label="EPC+F and BOT strategic projects overview" className="relative pt-28 pb-40 px-6 overflow-hidden">

          {/* Dot grid */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.025]"
            style={{
              backgroundImage: 'radial-gradient(circle, #d4af37 1px, transparent 1px)',
              backgroundSize: '56px 56px',
              maskImage: 'radial-gradient(ellipse at 40% 40%, black 20%, transparent 70%)',
            }}
          />
          {/* Ambient glow sphere */}
          <div
            className="hidden md:block absolute top-0 left-1/4 w-[700px] h-[500px] rounded-full blur-[160px] pointer-events-none"
            style={{ background: 'radial-gradient(ellipse, var(--gold-05) 0%, transparent 70%)' }}
          />
          {/* Blue accent */}
          <div
            className="hidden md:block absolute top-20 right-0 w-[400px] h-[400px] rounded-full blur-[120px] pointer-events-none"
            style={{ background: 'radial-gradient(ellipse, rgba(96,165,250,0.04) 0%, transparent 70%)' }}
          />

          {/* Scrolling wordmark */}
          <motion.div
            style={{ x: wordmarkX }}
            className="absolute bottom-16 left-0 pointer-events-none select-none opacity-[0.012]"
          >
            <span className="text-[20vw] font-black leading-none tracking-tighter whitespace-nowrap text-white uppercase">
              EPC+F · BOT · INFRASTRUCTURE
            </span>
          </motion.div>

          <div className="max-w-7xl mx-auto relative z-10">
            {/* Badge */}
            <motion.div {...fadeUp(0)} className="mb-10">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-gold-400/15 bg-gold-400/[0.04]">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
                <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/80">{t('projects_page.hero_eyebrow')}</span>
                <span className="w-px h-3 bg-white/10" />
                <span className="text-[0.6875rem] font-mono text-white/55 uppercase tracking-widest">EST. 2009</span>
              </div>
            </motion.div>

            {/* H1 */}
            <div className="mb-12">
              <motion.h1
                {...fadeUp(0.06)}
                className="font-black text-white leading-[0.88] tracking-tight"
                style={{ fontSize: 'clamp(56px, 9vw, 140px)' }}
              >
                {t('projects_page.hero_h1')}
                <br />
                <span className="italic text-gold-400">{t('projects_page.hero_h1_gold')}</span>
              </motion.h1>
            </div>

            {/* Two-col descriptor */}
            <div className="grid lg:grid-cols-[1fr_360px] gap-12 items-end mb-24">
              <motion.p {...fadeUp(0.12)} className="text-white/55 text-lg font-light leading-[1.8] max-w-2xl">
                {t('projects_page.hero_desc')}
              </motion.p>
              <motion.div {...fadeUp(0.18)} className="flex flex-col gap-4">
                <div className="h-px bg-gradient-to-r from-gold-400/25 to-transparent" />
                <p className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/30">Sectors Covered</p>
                <div className="flex flex-wrap gap-2">
                  {['Energy', 'Water', 'Infrastructure', 'Telecom', 'Reconstruction'].map((s) => (
                    <span key={s} className="px-3 py-1.5 rounded-lg bg-gold-400/[0.05] border border-gold-400/[0.12] text-[0.6875rem] font-black uppercase tracking-[0.2em] text-gold-400/55">
                      {s}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* KPI strip */}
            <motion.div
              {...fadeUp(0.22)}
              className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/[0.04] rounded-2xl overflow-hidden border border-white/[0.04]"
            >
              {[
                { value: '10+',   label: 'Sectors'   },
                { value: '40+',   label: 'Countries' },
                { value: '500+',  label: 'Projects'  },
                { value: 'EPC+F', label: 'Framework' },
              ].map((kpi) => (
                <div key={kpi.label} className="flex flex-col items-center justify-center py-8 px-6 bg-navy-950 hover:bg-[#070d1a] transition-colors duration-300">
                  <span className="text-3xl font-black font-mono text-white tracking-tight mb-1">{kpi.value}</span>
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/50">{kpi.label}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            WHAT IS EPC+F — editorial statement
        ══════════════════════════════════════════════════ */}
        <section aria-label="EPC+F explained" className="section-lazy bg-navy-900 border-y border-white/[0.04] py-24 px-6">
          <div className="max-w-5xl mx-auto">
            <motion.div {...fadeUp(0)} className="grid md:grid-cols-[220px_1fr] gap-12 items-start">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-px w-8 bg-gold-400/30" />
                  <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.4em] text-gold-400/50">WHAT WE DO</span>
                </div>
                {/* EPC+F vertical flow */}
                <div className="space-y-2">
                  {[
                    { code: 'E',  label: 'Engineering'  },
                    { code: 'P',  label: 'Procurement'  },
                    { code: 'C',  label: 'Construction' },
                    { code: '+F', label: 'Finance'      },
                  ].map((step) => (
                    <div key={step.code} className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-gold-400/[0.07] border border-gold-400/[0.16] flex items-center justify-center shrink-0">
                        <span className="text-[0.5625rem] font-black font-mono text-gold-400/75">{step.code}</span>
                      </div>
                      <span className="text-xs font-light text-white/35">{step.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-6">
                <p className="text-white/75 text-xl font-light leading-[1.75]">
                  <strong className="text-white font-black">EPC+F</strong> — Engineering, Procurement, Construction + Finance — is the integrated model through which Trilogy Trading coordinates and connects international engineering companies, EPC contractors, equipment manufacturers, investment groups, export credit agencies, and government stakeholders into cohesive project delivery frameworks.
                </p>
                <p className="text-white/50 text-base font-light leading-[1.8]">
                  Our <strong className="text-white/70 font-semibold">BOT (Build-Operate-Transfer)</strong> model enables strategic infrastructure investments through government–investor–operator collaboration, delivering lasting economic value across energy, water, logistics, and urban development sectors.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            EPC+F CAPABILITIES GRID
        ══════════════════════════════════════════════════ */}
        <section aria-label="EPC+F capabilities" className="section-lazy py-28 px-6">
          <div className="max-w-7xl mx-auto">

            <motion.div {...fadeUp(0)} className="flex items-end justify-between mb-14 pb-8 border-b border-white/[0.05]">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-px w-8 bg-gold-400/30" />
                  <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.4em] text-gold-400/50">PILLARS — 01</span>
                </div>
                <h2
                  className="font-black text-white tracking-tight leading-none"
                  style={{ fontSize: 'clamp(36px, 5vw, 72px)' }}
                >
                  {t('projects_page.epcf_heading')}
                </h2>
              </div>
              <span className="hidden md:block text-[0.6875rem] font-black font-mono text-white/25 uppercase tracking-widest">4 Pillars</span>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {EPCF_CAPABILITIES.map((cap, i) => (
                <CapabilityCard key={cap.num} cap={cap} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            BOT SECTORS
        ══════════════════════════════════════════════════ */}
        <section aria-label="BOT project sectors" className="section-lazy py-28 px-6 bg-navy-900 border-t border-white/[0.04]">
          <div className="max-w-7xl mx-auto">

            <motion.div {...fadeUp(0)} className="mb-16">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px w-8 bg-gold-400/30" />
                <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.4em] text-gold-400/50">SECTORS — 02</span>
              </div>
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <h2
                  className="font-black text-white tracking-tight leading-none"
                  style={{ fontSize: 'clamp(36px, 5vw, 72px)' }}
                >
                  {t('projects_page.bot_heading')}{' '}
                  <span className="italic text-gold-400">{t('projects_page.bot_heading_gold')}</span>
                </h2>
                <p className="text-white/50 text-base font-light max-w-sm leading-relaxed">
                  {t('projects_page.bot_desc')}
                </p>
              </div>
            </motion.div>

            {/* 3 + 2 grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              {BOT_SECTORS.slice(0, 3).map((s, i) => <BotCard key={s.title} sector={s} index={i} />)}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {BOT_SECTORS.slice(3).map((s, i) => <BotCard key={s.title} sector={s} index={i + 3} />)}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            CHINESE & INTERNATIONAL PARTNERS NETWORK
        ══════════════════════════════════════════════════ */}
        <section aria-label="Chinese and international strategic partners network" className="section-lazy py-28 px-6 relative overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 70% 50%, var(--gold-04) 0%, transparent 60%)' }}
          />
          <div className="max-w-7xl mx-auto relative z-10">

            <motion.div {...fadeUp(0)} className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 pb-8 border-b border-white/[0.05]">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-px w-8 bg-gold-400/30" />
                  <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.4em] text-gold-400/50">NETWORK — 03</span>
                </div>
                <h2
                  className="font-black text-white tracking-tight leading-none"
                  style={{ fontSize: 'clamp(36px, 5vw, 72px)' }}
                >
                  {t('projects_page.partners_heading')}{' '}
                  <span className="italic text-gold-400">{t('projects_page.partners_heading_gold')}</span>
                </h2>
              </div>
              <p className="text-white/50 text-sm font-light max-w-xs leading-relaxed">
                {t('projects_page.partners_desc')}
              </p>
            </motion.div>

            <div className="grid lg:grid-cols-2 gap-4">

              {/* Chinese ecosystem panel */}
              <motion.div
                {...fadeUp(0.06)}
                className="relative rounded-[1.5rem] border border-white/[0.06] overflow-hidden"
                style={{ background: '#06080f' }}
              >
                <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 100% 0%, var(--gold-04) 0%, transparent 60%)' }} />
                <div className="p-8 border-b border-white/[0.05] flex items-center justify-between">
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/60">Chinese Strategic Ecosystem</span>
                  <span className="text-[0.6875rem] font-black font-mono text-white/20">CN · {CHINESE_PARTNERS.length} Types</span>
                </div>
                <ul className="p-8 space-y-3">
                  {CHINESE_PARTNERS.map((partner, i) => (
                    <motion.li
                      key={partner}
                      initial={{ opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ duration: 0.5, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                      className="group flex items-center gap-4 cursor-default"
                    >
                      <span className="text-[0.5625rem] font-black font-mono text-white/18 group-hover:text-gold-400/35 transition-colors duration-300 shrink-0 w-5">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-gold-400/35 shrink-0 group-hover:bg-gold-400/70 transition-colors duration-300" />
                      <span className="text-sm font-light text-white/60 group-hover:text-white/80 transition-colors duration-300">{partner}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>

              {/* Global specialists panel */}
              <div className="flex flex-col gap-3">
                <motion.div
                  {...fadeUp(0.1)}
                  className="px-6 py-4 rounded-xl border border-white/[0.05] bg-navy-900/50 flex items-center justify-between"
                >
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-white/35">Global Specialist Network</span>
                  <span className="text-[0.6875rem] font-black font-mono text-white/20">GL · {GLOBAL_SPECIALISTS.length} Sectors</span>
                </motion.div>
                {GLOBAL_SPECIALISTS.map((s, i) => (
                  <motion.div
                    key={s.sector}
                    initial={{ opacity: 0, x: 12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.55, delay: 0.1 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className="group flex items-center gap-4 px-6 py-4 rounded-xl border border-white/[0.05] bg-navy-900/40 hover:border-white/[0.1] hover:bg-navy-900/70 transition-[border-color,background-color] duration-300 cursor-default"
                  >
                    <span className="text-[0.5625rem] font-black font-mono text-white/18 group-hover:text-white/35 transition-colors duration-300 shrink-0 w-5">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div
                      className="w-2 h-2 rounded-full shrink-0 opacity-55 group-hover:opacity-100 transition-opacity duration-300"
                      style={{ background: `rgba(${s.accent},1)`, boxShadow: `0 0 8px rgba(${s.accent},0.45)` }}
                    />
                    <span className="text-sm font-black text-white/60 uppercase tracking-[0.1em] group-hover:text-white/85 transition-colors duration-300 flex-1">{s.sector}</span>
                    <ChevronRight size={11} className="text-white/12 group-hover:text-white/30 transition-colors duration-300 shrink-0" />
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Strategic value strip */}
            <motion.div
              {...fadeUp(0.18)}
              className="mt-4 grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-white/[0.04] rounded-2xl overflow-hidden border border-white/[0.04] bg-navy-950"
            >
              {[
                { label: 'Chinese EPC Ecosystem Access',    num: '01' },
                { label: 'Multi-Sector Partnerships',       num: '02' },
                { label: 'Integrated E+F Structuring',      num: '03' },
                { label: 'Large-Scale Coordination',        num: '04' },
                { label: 'Government to Contractor Bridge', num: '05' },
              ].map((val) => (
                <div key={val.label} className="group flex flex-col items-center justify-center py-6 px-4 hover:bg-[#070d1a] transition-colors duration-300 text-center gap-2">
                  <span className="text-[0.5rem] font-black font-mono text-gold-400/20 group-hover:text-gold-400/45 transition-colors duration-300">{val.num}</span>
                  <span className="text-[0.5625rem] font-black uppercase tracking-[0.18em] text-white/38 group-hover:text-white/60 transition-colors duration-300 leading-snug">{val.label}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            EBC MODEL
        ══════════════════════════════════════════════════ */}
        <section aria-label="EBC — Engineering, Business and Construction model" className="section-lazy py-28 px-6 bg-navy-900 border-t border-white/[0.04] relative overflow-hidden">
          <div
            className="hidden md:block absolute top-0 right-1/4 w-[500px] h-[400px] rounded-full blur-[140px] pointer-events-none"
            style={{ background: 'radial-gradient(ellipse, rgba(96,165,250,0.04) 0%, transparent 70%)' }}
          />
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="grid lg:grid-cols-[1fr_1fr] gap-16 items-start">

              {/* Left — explanation */}
              <motion.div {...fadeUp(0)}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-px w-8 bg-gold-400/30" />
                  <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.4em] text-gold-400/50">EBC MODEL — 04</span>
                </div>
                <h2
                  className="font-black text-white tracking-tight leading-[0.92] mb-8"
                  style={{ fontSize: 'clamp(2.5rem, 4.5vw, 5rem)' }}
                >
                  Engineering,{' '}
                  <span className="italic text-gold-400">Business</span>
                  <br />&amp; Construction
                </h2>
                <p className="text-white/55 text-base font-light leading-[1.8] mb-10 max-w-lg">
                  The EBC model integrates engineering design, business structuring, and construction execution into a unified project delivery framework — enhancing our ability to connect technical delivery with financial structuring and commercial viability across international infrastructure.
                </p>

                {/* EPC+F vs EBC comparison */}
                <div className="grid grid-cols-2 gap-3">
                  <div
                    className="relative p-5 rounded-xl border border-white/[0.06] overflow-hidden"
                    style={{ background: '#060c18' }}
                  >
                    <p className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-gold-400/50 mb-2">EPC+F</p>
                    <p className="text-xs text-white/40 font-light leading-relaxed">Engineering · Procurement · Construction · Finance</p>
                  </div>
                  <div
                    className="relative p-5 rounded-xl border border-gold-400/[0.14] overflow-hidden"
                    style={{ background: 'rgba(212,175,55,0.03)' }}
                  >
                    <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none" style={{ background: 'radial-gradient(circle at 100% 0%, var(--gold-07) 0%, transparent 70%)' }} />
                    <p className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-gold-400/80 mb-2">EBC</p>
                    <p className="text-xs text-white/55 font-light leading-relaxed">Engineering · Business · Construction</p>
                  </div>
                </div>
              </motion.div>

              {/* Right — three pillar cards */}
              <div className="space-y-4">
                {EBC_PILLARS.map((pillar, i) => (
                  <motion.div
                    key={pillar.code}
                    initial={{ opacity: 0, x: 24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.75, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ borderColor: `rgba(${pillar.accent},0.28)` }}
                    className="group relative flex gap-5 p-7 rounded-[1.25rem] border overflow-hidden cursor-default"
                    style={{ background: '#060c18', borderColor: 'rgba(255,255,255,0.05)' }}
                  >
                    {/* Watermark letter */}
                    <div
                      aria-hidden="true"
                      className="absolute top-2 right-4 text-[88px] font-black leading-none select-none pointer-events-none italic"
                      style={{ color: `rgba(${pillar.accent},0.04)` }}
                    >
                      {pillar.code}
                    </div>
                    {/* Top shimmer */}
                    <div
                      className="absolute top-0 left-6 right-6 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                      style={{ background: `linear-gradient(90deg, transparent, rgba(${pillar.accent},0.5), transparent)` }}
                    />
                    {/* Corner glow */}
                    <div
                      className="absolute top-0 right-0 w-32 h-32 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                      style={{ background: `radial-gradient(circle at 100% 0%, rgba(${pillar.accent},0.08) 0%, transparent 70%)` }}
                    />

                    {/* Code badge */}
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 self-start group-hover:scale-105 transition-transform duration-500"
                      style={{
                        background: `rgba(${pillar.accent},0.08)`,
                        border: `1px solid rgba(${pillar.accent},0.22)`,
                      }}
                    >
                      <span className="text-base font-black font-mono" style={{ color: `rgba(${pillar.accent},0.85)` }}>{pillar.code}</span>
                    </div>

                    <div className="flex-1 relative z-10">
                      <h3 className="text-base font-black text-white/85 mb-2.5 tracking-tight group-hover:text-white transition-colors duration-300">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-white/50 font-light leading-[1.7]">{pillar.desc}</p>
                    </div>

                    {/* Inset glow */}
                    <div
                      className="absolute inset-0 rounded-[1.25rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                      style={{ boxShadow: `inset 0 0 60px rgba(${pillar.accent},0.025)` }}
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            WHY TRILOGY
        ══════════════════════════════════════════════════ */}
        <section aria-label="Why choose Trilogy Trading for EPC+F and BOT projects" className="section-lazy py-28 px-6 bg-navy-900 border-t border-white/[0.04]">
          <div className="max-w-7xl mx-auto">
            <motion.div {...fadeUp(0)} className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 pb-8 border-b border-white/[0.04]">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-px w-8 bg-gold-400/30" />
                  <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.4em] text-gold-400/50">ADVANTAGE — 05</span>
                </div>
                <h2
                  className="font-black text-white tracking-tight leading-none"
                  style={{ fontSize: 'clamp(36px, 5vw, 72px)' }}
                >
                  {t('projects_page.why_heading')}{' '}
                  <span className="italic text-gold-400">{t('projects_page.why_heading_gold')}</span>
                  {' '}{t('projects_page.why_heading_suffix', 'Advantage')}
                </h2>
              </div>
              <p className="text-white/45 text-sm font-light max-w-xs leading-relaxed">
                Five pillars that make Trilogy Trading the ideal partner for complex infrastructure initiatives.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {WHY_PILLARS.map((pillar, i) => {
                const Icon = pillar.icon
                return (
                  <motion.div
                    key={pillar.title}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.8, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ borderColor: 'var(--gold-20)' }}
                    className="group relative flex flex-col gap-5 p-7 rounded-[1.25rem] border overflow-hidden cursor-default"
                    style={{ background: '#060c18', borderColor: 'rgba(255,255,255,0.05)' }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-gold-400/[0.06] border border-gold-400/[0.12] flex items-center justify-center text-gold-400/65 group-hover:text-gold-400 group-hover:bg-gold-400/10 group-hover:border-gold-400/25 transition-[color,background-color,border-color] duration-500 shrink-0">
                      <Icon size={18} />
                    </div>
                    <h3 className="text-sm font-black text-white/85 tracking-tight leading-snug group-hover:text-white transition-colors duration-300">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-white/50 font-light leading-[1.7] flex-1">{pillar.desc}</p>
                    <div className="mt-auto pt-4 border-t border-white/[0.04]">
                      <span className="text-[0.5625rem] font-black uppercase tracking-[0.25em] text-gold-400/35">{pillar.stat}</span>
                    </div>
                    <div
                      className="absolute inset-0 rounded-[1.25rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                      style={{ boxShadow: 'inset 0 0 50px var(--gold-04)' }}
                    />
                  </motion.div>
                )
              })}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            CTA
        ══════════════════════════════════════════════════ */}
        <section aria-label="Partner with Trilogy Trading on EPC+F and BOT projects" className="section-lazy py-32 px-6 relative overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 50% 100%, var(--gold-06) 0%, transparent 60%)' }}
          />

          <motion.div {...fadeUp(0)} className="max-w-4xl mx-auto">
            <div
              className="relative rounded-[2.5rem] overflow-hidden p-14 md:p-20 text-center"
              style={{
                background: 'linear-gradient(135deg, #070d1b 0%, #060a14 100%)',
                border: '1px solid var(--gold-12)',
                boxShadow: '0 0 0 1px var(--gold-04), 0 40px 120px rgba(0,0,0,0.6)',
              }}
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(100% 100% at 100% 100%, var(--gold-06) 0%, transparent 60%)' }}
              />
              <div
                className="absolute top-0 left-1/4 right-1/4 h-px"
                style={{ background: 'linear-gradient(90deg, transparent, var(--gold-40), transparent)' }}
              />

              <span className="relative z-10 text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/40 block mb-6">{t('projects_page.cta_eyebrow')}</span>

              <h2
                className="relative z-10 font-black text-white mb-6 tracking-tight"
                style={{ fontSize: 'clamp(32px, 5vw, 68px)', lineHeight: 1 }}
              >
                {t('projects_page.cta_h1')}
                <br />
                <span className="italic text-gold-400">{t('projects_page.cta_h1_gold')}</span>
              </h2>

              <p className="relative z-10 text-white/65 text-base font-light max-w-md mx-auto mb-12 leading-relaxed">
                {t('projects_page.cta_desc')}
              </p>

              <div className="relative z-10">
                <MagneticButton>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl text-black text-[0.6875rem] font-black uppercase tracking-[0.3em] transition duration-300 hover:scale-105 active:scale-95"
                    style={{
                      background: 'var(--gradient-gold)',
                      boxShadow: '0 12px 40px var(--gold-20)',
                    }}
                  >
                    {t('projects_page.cta_button')}
                    <ArrowRight size={16} />
                  </Link>
                </MagneticButton>
              </div>

              <div className="relative z-10 mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3">
                {['EPC+F', 'BOT', 'Infrastructure', 'Investment', 'Trade Finance'].map((tag) => (
                  <span key={tag} className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-white/30">{tag}</span>
                ))}
              </div>

              {/* Floating rotating badge */}
              <div
                className="absolute -bottom-6 -right-6 hidden xl:flex flex-col items-center justify-center w-28 h-28 rounded-[1.5rem] rotate-6 hover:rotate-0 transition-transform duration-700 cursor-default select-none"
                style={{ background: 'var(--gradient-gold)', boxShadow: '0 16px 40px var(--gold-30)' }}
              >
                <Globe2 size={22} className="text-black mb-2" />
                <p className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-black/80 text-center leading-tight">Global<br />Projects</p>
              </div>
            </div>
          </motion.div>
        </section>

      </div>
    </PageTransition>
  )
}
