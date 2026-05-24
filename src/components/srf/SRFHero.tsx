import { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { Flame, Leaf, ShieldCheck, Zap, ChevronLeft, BarChart2, Droplets, FlameKindling, Beaker, Wind } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { fadeUp, AnimatedNumber } from './srfUtils'

const SPECS = [
  { ar: 'Net Calorific Value',   en: 'NCV',       value: '17.1', unit: 'MJ/kg', icon: Flame,         highlight: true,  barMax: 25,   coalCompare: '29 MJ/kg (Coal)' },
  { ar: 'Gross Calorific Value', en: 'GCV',       value: '18.9', unit: 'MJ/kg', icon: FlameKindling, highlight: false, barMax: 25,   coalCompare: null },
  { ar: 'Moisture Content',      en: 'Moisture',  value: '10.9', unit: '%',     icon: Droplets,      highlight: false, barMax: 30,   coalCompare: null },
  { ar: 'Chlorine Content',      en: 'Chlorine',  value: '0.11', unit: '%',     icon: Beaker,        highlight: true,  barMax: 0.5,  coalCompare: null },
  { ar: 'Ash Content',           en: 'Ash',       value: '5.4',  unit: '%',     icon: Wind,          highlight: false, barMax: 20,   coalCompare: null },
  { ar: 'Volatile Matter',       en: 'Volatiles', value: '76.4', unit: '%',     icon: BarChart2,     highlight: false, barMax: 100,  coalCompare: null },
]

const VALUE_CARDS = [
  {
    icon: Zap,
    color: 'from-gold-400/20 to-gold-400/5',
    border: 'border-gold-400/20 hover:border-gold-400/50',
    iconColor: 'text-gold-400',
    glow: 'var(--gold-15)',
    badge: 'Energy Efficiency',
    title: '1.5 t = 1 t Coal',
    desc: 'One and a half tonnes of SRF delivers the full thermal energy of one tonne of coal — superior calorific efficiency at a lower environmental cost.',
    stat: '1.5',
    statSuffix: ':1',
    statLabel: 'Thermal Efficiency Ratio',
    animateTo: 1.5,
    decimals: 1,
  },
  {
    icon: ShieldCheck,
    color: 'from-emerald-500/20 to-emerald-500/5',
    border: 'border-emerald-500/20 hover:border-emerald-500/50',
    iconColor: 'text-emerald-400',
    glow: 'rgba(34,197,94,0.15)',
    badge: 'Asset Protection',
    title: 'Industrial Kiln Friendly',
    desc: 'Ultra-low chlorine content (0.11%) protects cement kilns from chemical corrosion and extends their operational lifespan.',
    stat: '0.11',
    statSuffix: '%',
    statLabel: 'Chlorine Content Only',
    animateTo: 0.11,
    decimals: 2,
  },
  {
    icon: Leaf,
    color: 'from-green-400/20 to-green-400/5',
    border: 'border-green-400/20 hover:border-green-400/50',
    iconColor: 'text-green-400',
    glow: 'rgba(74,222,128,0.15)',
    badge: 'Carbon Neutral',
    title: 'Biomass 64.4%',
    desc: 'An exceptional biomass fraction that supports carbon neutrality targets and opens the door to carbon credits under European standards.',
    stat: '64.4',
    statSuffix: '%',
    statLabel: 'Biomass Content',
    animateTo: 64.4,
    decimals: 1,
  },
]

export default function SRFHero() {
  const heroRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress: pageScrollProgress } = useScroll()
  const scaleXSpring = useSpring(pageScrollProgress, { stiffness: 200, damping: 30 })

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY       = useTransform(scrollYProgress, [0, 1], [0, 120])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  return (
    <>
      {/* ── Scroll progress bar ─────────────────────────────── */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] bg-emerald-500 z-[200] origin-left pointer-events-none"
        style={{ scaleX: scaleXSpring, transformOrigin: 'left' }}
      />

      {/* ── Back link ──────────────────────────────────── */}
      <div className="relative z-50 max-w-7xl mx-auto px-6 pt-6">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-white/55 hover:text-gold-400 text-[0.6875rem] font-black uppercase tracking-[0.3em] transition-colors duration-300 group"
        >
          <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform duration-300" />
          Back to Products
        </Link>
      </div>

      {/* ════════════════════════════════════════════════
          HERO
      ════════════════════════════════════════════════ */}
      <section ref={heroRef} aria-label="Solid Recovered Fuel product hero" className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-16 pb-32">

        {/* Layered background */}
        <div className="absolute inset-0 bg-navy-950" />

        {/* Green energy ambient */}
        <div className="absolute top-1/4 right-1/4 w-[600px] h-[600px] rounded-full bg-emerald-500/[0.04] blur-[160px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/3 w-[500px] h-[400px] rounded-full bg-gold-400/[0.03] blur-[140px] pointer-events-none" />

        {/* Primary diagonal grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.035] pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(rgba(34,197,94,0.6) 1px, transparent 1px),
              linear-gradient(90deg, rgba(34,197,94,0.6) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
            transform: 'rotateX(50deg) scale(2.5)',
            transformOrigin: 'top',
          }}
        />

        {/* Second diagonal grid — different rotation */}
        <div
          className="absolute inset-0 opacity-[0.02] pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(var(--gold-50) 1px, transparent 1px),
              linear-gradient(90deg, var(--gold-50) 1px, transparent 1px)
            `,
            backgroundSize: '80px 80px',
            transform: 'rotateZ(15deg) rotateX(30deg) scale(3)',
            transformOrigin: 'center',
          }}
        />

        {/* Horizontal scan-line */}
        <motion.div
          className="absolute left-0 right-0 h-[1px] bg-emerald-400/20 pointer-events-none"
          style={{ top: 0 }}
          animate={{ y: [0, 300] }}
          transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
        />

        {/* Large watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden" aria-hidden>
          <span
            className="font-black text-[clamp(80px,16vw,240px)] leading-none select-none whitespace-nowrap uppercase opacity-[0.018] tracking-tighter"
            style={{ color: '#22c55e', fontFamily: 'Arial Black, sans-serif' }}
          >
            SRF / RDF
          </span>
        </div>

        {/* Floating CO2 reduction badge */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="absolute top-32 left-8 hidden xl:flex flex-col gap-1 p-3 border-r border-emerald-500/30 pl-5"
        >
          <span className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/50">CO₂ Emissions Reduction</span>
          <span className="text-3xl font-black font-mono text-emerald-400 leading-none">−40%</span>
          <span className="text-[0.6875rem] font-mono text-white/50">vs. conventional coal</span>
        </motion.div>

        {/* Hero content */}
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 max-w-5xl mx-auto px-6 text-center"
        >
          {/* Badge */}
          <motion.div {...fadeUp(0)} className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.07]">
              <span className="relative flex items-center justify-center">
                <span className="absolute w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping opacity-30" />
                <span className="relative w-1.5 h-1.5 rounded-full bg-emerald-500" />
              </span>
              <span className="text-xs font-black uppercase tracking-[0.3em] text-emerald-400/90">Sustainable Industrial Solution</span>
              <Separator orientation="vertical" className="h-3 bg-white/10" />
              <span className="text-xs font-mono text-white/55">EN 15359 Certified</span>
            </div>
          </motion.div>

          {/* Title */}
          <motion.div {...fadeUp(0.1)} className="mb-6">
            <h1
              className="font-black leading-[1.1] tracking-tight text-white"
              style={{
                fontSize: 'clamp(42px, 7vw, 110px)',
              }}
            >
              Solid Recovered Fuel
            </h1>
            <div className="flex items-center justify-center gap-4 mt-3">
              <span className="h-px w-16 bg-emerald-500/30" />
              <span
                className="text-[clamp(18px,2.5vw,32px)] font-black font-mono tracking-widest"
                style={{ color: '#22c55e' }}
              >
                SRF / RDF
              </span>
              <span className="h-px w-16 bg-emerald-500/30" />
            </div>
          </motion.div>

          {/* Sub headline */}
          <motion.p
            {...fadeUp(0.2)}
            className="text-xl md:text-2xl text-white/35 max-w-3xl mx-auto leading-relaxed font-light mb-14"
          >
            A sustainable alternative to fossil fuels in heavy industry — reducing carbon emissions by{' '}
            <span className="text-emerald-400 font-bold">40%</span> compared to coal,
            with high calorific value and full compliance with European standards.
          </motion.p>

          {/* Animated impact strip */}
          <motion.div
            {...fadeUp(0.3)}
            className="grid grid-cols-3 gap-4 max-w-2xl mx-auto"
          >
            {[
              { to: 17.1,  decimals: 1, suffix: '',    unit: 'MJ/kg', label: 'Net Calorific Value' },
              { to: 0.11,  decimals: 2, suffix: '%',   unit: '',      label: 'Low Chlorine Content' },
              { to: 64.4,  decimals: 1, suffix: '%',   unit: '',      label: 'Biomass Fraction' },
            ].map(({ to, decimals, suffix, unit, label }) => (
              <div key={label} className="flex flex-col items-center gap-1 p-4 rounded-2xl bg-white/[0.025] border border-white/[0.06]">
                <span className="text-2xl md:text-3xl font-black font-mono text-white leading-none tabular-nums flex items-baseline gap-1">
                  <AnimatedNumber to={to} decimals={decimals} suffix={suffix} />
                  {unit && <span className="text-emerald-400 text-base">{unit}</span>}
                </span>
                <span className="text-[0.6875rem] font-mono text-white/55 uppercase tracking-[0.15em] text-center">{label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-[#050d1a] to-transparent pointer-events-none" />
      </section>

      {/* ─── Product Definition — AI-extractable prose & specs ─── */}
      <section aria-label="Solid Recovered Fuel product overview" className="max-w-5xl mx-auto px-6 py-20 border-t border-white/[0.03]">
        <article itemScope itemType="https://schema.org/Product">
          <meta itemProp="name" content="Solid Recovered Fuel (SRF/RDF)" />
          <meta itemProp="brand" content="Trilogy Supplies Commercial Agencies Trading LLC" />
          <div className="max-w-3xl">
            <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-emerald-400/70 block mb-4">Product Overview</span>
            <p className="text-white/60 text-base leading-relaxed mb-8" itemProp="description">
              <abbr title="Solid Recovered Fuel">SRF</abbr> (also classified as <abbr title="Refuse Derived Fuel">RDF</abbr>) is a processed
              waste-derived fuel produced from non-hazardous municipal and industrial waste. Trilogy Trading supplies{' '}
              <abbr title="European Standard EN 15359 — Solid Recovered Fuels">EN 15359</abbr>-certified{' '}
              <abbr title="Solid Recovered Fuel">SRF</abbr> with a <abbr title="Net Calorific Value">NCV</abbr> of 17.1 MJ/kg,
              64.4% biomass fraction, and ultra-low chlorine content of 0.11%. Used as a coal alternative in cement kilns and
              industrial power plants, it delivers approximately 40% lower <abbr title="Carbon Dioxide">CO₂</abbr> emissions versus
              conventional coal. Sourced from the UK, Europe, and Turkey with <abbr title="United Kingdom Accreditation Service">UKAS</abbr>{' '}
              / <abbr title="International Organization for Standardization">ISO</abbr> 17025 inspection.
            </p>
            <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { label: 'Origin',         value: 'UK, Europe, Turkey' },
                { label: 'Minimum Order',  value: '500 MT' },
                { label: 'Lead Time',      value: '14–30 days' },
                { label: 'Incoterms',      abbr: 'International Commercial Terms', value: 'CIF, CFR, DAP' },
                { label: 'Inspection',     value: 'UKAS / ISO 17025' },
                { label: 'Certification',  value: 'EN 15359' },
              ].map(({ label, abbr: abbrTitle, value }) => (
                <div key={label} className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                  <dt className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/40 mb-1">
                    {abbrTitle ? <abbr title={abbrTitle}>{label}</abbr> : label}
                  </dt>
                  <dd className="text-white/70 text-sm font-medium leading-snug">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </article>
      </section>

      {/* ════════════════════════════════════════════════
          VALUE CARDS
      ════════════════════════════════════════════════ */}
      <section aria-label="Key advantages of SRF/RDF" className="relative max-w-7xl mx-auto px-6 pb-28">
        <motion.div {...fadeUp(0)} className="text-center mb-14">
          <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/70 block mb-3">Key Advantages</span>
          <h2 className="text-3xl md:text-4xl font-black text-white/80 uppercase tracking-tight">
            Why SRF/RDF?
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {VALUE_CARDS.map(({ icon: Icon, color, border, iconColor, glow, badge, title, desc, statSuffix, statLabel, animateTo, decimals }, i) => (
            <motion.div
              key={badge}
              {...fadeUp(i * 0.1)}
              className={`group relative flex flex-col gap-5 p-7 rounded-[1.75rem] bg-gradient-to-b ${color} border ${border} transition duration-500 cursor-default overflow-hidden`}
            >
              {/* Glow on hover */}
              <div
                className="absolute inset-0 rounded-[1.75rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ boxShadow: `inset 0 0 60px ${glow}` }}
              />

              {/* Top row */}
              <div className="flex items-start justify-between">
                <div className={`w-12 h-12 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center ${iconColor} group-hover:scale-110 transition-transform duration-500`}>
                  <Icon size={22} />
                </div>
                <Badge variant="outline" className={`text-[0.6875rem] font-black uppercase tracking-[0.2em] border px-2 py-1 rounded-lg ${iconColor} border-current bg-current/10`}>
                  {badge}
                </Badge>
              </div>

              {/* Animated stat */}
              <div className="mt-2">
                <span className={`text-4xl font-black font-mono ${iconColor} leading-none tabular-nums block mb-1`}>
                  <AnimatedNumber to={animateTo} decimals={decimals} suffix={statSuffix} />
                </span>
                <span className="text-[0.6875rem] font-mono text-white/50 uppercase tracking-[0.15em]">{statLabel}</span>
              </div>

              <Separator className="bg-white/[0.06]" />

              {/* Title + desc */}
              <div>
                <h3 className="text-lg font-black text-white mb-2 leading-tight">
                  {title}
                </h3>
                <p className="text-sm text-white/35 leading-relaxed font-light">{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </>
  )
}

export { SPECS }
