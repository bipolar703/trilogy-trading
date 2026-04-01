import { useRef, useState } from 'react'
import SEO from '@/components/SEO'
import { Link } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'framer-motion'
import PageTransition from '@/components/PageTransition'
import { 
  ArrowRight, 
  Search, 
  ShieldCheck, 
  Truck, 
  BarChart3, 
  Scale, 
  Zap,
  CheckCircle2
} from 'lucide-react'
import AnimatedHeader from '@/components/AnimatedHeader'
import { SERVICES, STATS } from '@/data/siteData'
import { useTranslation } from 'react-i18next'
import LogisticsPath from '@/components/LogisticsPath'
import TextReveal from '@/components/TextReveal'
import MagneticButton from '@/components/MagneticButton'

const PRODUCT_SAVINGS: Record<string, { label: string; savingPct: number; basePrice: number }> = {
  urea:   { label: 'Urea 46%N',     savingPct: 0.09, basePrice: 312  },
  dap:    { label: 'DAP',           savingPct: 0.08, basePrice: 578  },
  rebar:  { label: 'Steel Rebar',   savingPct: 0.07, basePrice: 524  },
  hdpe:   { label: 'HDPE Granules', savingPct: 0.10, basePrice: 1140 },
  cement: { label: 'OPC Cement',    savingPct: 0.06, basePrice: 98   },
  gasoil: { label: 'Gas Oil 0.1%',  savingPct: 0.08, basePrice: 762  },
}

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  'Sourcing': <Search size={32} />,
  'Logistics': <Truck size={32} />,
  'Quality Control': <ShieldCheck size={32} />,
  'Market Intelligence': <BarChart3 size={32} />,
  'Trade Finance': <Scale size={32} />,
  'Logistics Support': <Truck size={32} />,
  'Trade Inspection': <ShieldCheck size={32} />,
}

export default function Services() {
  const [volume, setVolume] = useState(500)
  const [product, setProduct] = useState('urea')

  const selected = PRODUCT_SAVINGS[product]
  const marketCost = volume * selected.basePrice
  const trilogyCost = marketCost * (1 - selected.savingPct)
  const savings = marketCost - trilogyCost
  const savingsPct = (selected.savingPct * 100).toFixed(0)

  const { t } = useTranslation()
  const processRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: processRef,
    offset: ["start center", "end center"]
  })

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })

  return (
    <PageTransition>
    <div>
      <SEO title="Services" description="End-to-end trade services: global sourcing, logistics, trade finance, quality assurance, market intelligence, and agency representation." path="/services" />
      <AnimatedHeader
        badge={t('services_page.badge')}
        title={
          <>
            <span className="text-white">{t('services_page.title1')} </span>
            <span className="gradient-text-gold">{t('services_page.title2')}</span>
          </>
        }
        subtitle={t('services_page.subtitle')}
        minHeight="400px"
      />

      {/* Services grid */}
      <section className="relative py-24 px-6 overflow-hidden">
        {/* Ambient background detail */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gold-500/[0.03] rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SERVICES.map((svc, idx) => (
              <motion.div
                key={svc.title}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -8 }}
                className="group relative p-12 rounded-[2.5rem] glass-premium border border-white/[0.08] hover:border-gold-500/30 transition-all duration-700 overflow-hidden"
              >
                <div className="noise-overlay" />
                
                {/* 🔦 Spotlight */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 bg-gradient-to-br from-gold-500/[0.08] via-transparent to-transparent pointer-events-none" />
                
                <div className="w-20 h-20 rounded-2xl bg-gold-500/5 flex items-center justify-center text-gold-400 mb-10 group-hover:bg-gold-500/10 group-hover:scale-110 transition-all duration-700 border border-gold-500/10 shadow-[0_0_30px_rgba(212,175,55,0.05)]">
                  {SERVICE_ICONS[svc.title] || <Zap size={36} />}
                </div>
                
                <h3 className="font-display font-bold text-3xl text-white mb-6 tracking-tight group-hover:text-gold-400 transition-colors duration-500">
                  {t(`services.${svc.id}.title`, svc.title)}
                </h3>
                <p className="text-white/40 leading-relaxed text-lg font-light group-hover:text-white/60 transition-colors duration-500">
                  {t(`services.${svc.id}.desc`, svc.description)}
                </p>
                
                {/* High-craft detail line */}
                <div className="mt-10 h-[1px] w-12 bg-white/10 group-hover:w-full group-hover:bg-gold-500/20 transition-all duration-1000" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Logistics Path ─────────────────────────────────── */}
      <section className="py-24 px-6 bg-[#05070a]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tighter mb-4">
              <span className="text-white"><TextReveal>End-to-End</TextReveal> </span>
              <span className="text-gold-500 font-serif italic"><TextReveal delay={0.1}>Trade Flow</TextReveal></span>
            </h2>
            <p className="text-white/35 max-w-xl mx-auto font-light">
              Every shipment follows a structured, documented process from verified origin to final delivery.
            </p>
          </div>
          <div className="relative p-8 rounded-3xl bg-white/[0.02] border border-white/[0.04]">
            <LogisticsPath />
          </div>
        </div>
      </section>

      {/* Stats strip - Re-imagined for Luxury Institutional */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gold-400" />
        {/* High-fidelity grain overlay */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay opacity-30" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
            {STATS.map((s, idx) => (
              <motion.div 
                key={s.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <p className="font-display font-black text-5xl text-black/90 tracking-tighter mb-2">{s.value}</p>
                <p className="text-black/60 text-xs uppercase tracking-[0.2em] font-bold">
                  {t(`stats.${['years','countries','projects','satisfaction'][idx]}`, s.label)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Diagonal cut design */}
        <div className="absolute -top-1 w-full h-8 bg-[#05070a] skew-y-1 origin-right" />
        <div className="absolute -bottom-1 w-full h-8 bg-[#05070a] -skew-y-1 origin-left" />
      </section>

      {/* ─── ROI Calculator ─────────────────────────────────── */}
      <section className="py-32 px-6 bg-[#05070a] relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gold-500/[0.03] rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-5xl mx-auto relative z-10">
          {/* Section header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/20 mb-6">
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-gold-400">Savings Estimator</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">
              <span className="text-white"><TextReveal>How Much</TextReveal></span>{' '}
              <span className="text-gold-500 font-serif italic"><TextReveal delay={0.1}>Could You Save?</TextReveal></span>
            </h2>
            <p className="text-white/35 max-w-lg mx-auto text-lg font-light">
              Trilogy's sourcing network typically delivers 6–10% below open market benchmarks.
            </p>
          </div>

          {/* Calculator card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-[3rem] glass-premium overflow-hidden border border-white/[0.08] p-12 md:p-20 shadow-[0_40px_100px_rgba(0,0,0,0.6)] relative group"
          >
            <div className="noise-overlay" />
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-gold-500/30 to-transparent group-hover:via-gold-500/60 transition-all duration-1000" />
            <div className="grid md:grid-cols-2 gap-16 items-start">

              {/* Left: inputs */}
              <div className="space-y-10">

                {/* Product selector */}
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.25em] text-white/30">
                    Commodity
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(PRODUCT_SAVINGS).map(([key, val]) => (
                      <button
                        key={key}
                        onClick={() => setProduct(key)}
                        className={`px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-left transition-all ${
                          product === key
                            ? 'bg-gold-500/20 border border-gold-500/40 text-gold-300'
                            : 'bg-white/[0.02] border border-white/[0.06] text-white/30 hover:border-white/20 hover:text-white/50'
                        }`}
                      >
                        {val.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Volume slider */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black uppercase tracking-[0.25em] text-white/30">
                      Volume (MT)
                    </label>
                    <span className="text-gold-400 font-black text-lg tabular-nums">
                      {volume.toLocaleString()} MT
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={5000}
                    step={50}
                    value={volume}
                    onChange={e => setVolume(Number(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gold-400 [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(212,175,55,0.5)] [&::-webkit-slider-thumb]:cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] text-white/20 font-black uppercase tracking-widest">
                    <span>50 MT</span>
                    <span>5,000 MT</span>
                  </div>
                </div>
              </div>

              {/* Right: results */}
              <div className="space-y-6">
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-white/30 mb-2">Estimated Outcome</p>

                {/* Market cost */}
                <div className="flex justify-between items-center p-5 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
                  <span className="text-[11px] font-black uppercase tracking-widest text-white/40">Market Rate Cost</span>
                  <span className="text-white/60 font-bold tabular-nums">${marketCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                </div>

                {/* Trilogy cost */}
                <div className="flex justify-between items-center p-5 rounded-2xl bg-gold-500/[0.06] border border-gold-500/20">
                  <span className="text-[11px] font-black uppercase tracking-widest text-gold-400">Via Trilogy</span>
                  <span className="text-gold-300 font-bold tabular-nums">${trilogyCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                </div>

                {/* Savings highlight */}
                <div className="p-8 rounded-2xl bg-gradient-to-br from-gold-500/10 to-gold-900/10 border border-gold-500/30 text-center">
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gold-500/60 mb-3">Estimated Saving</p>
                  <motion.p
                    key={`${volume}-${product}`}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="text-5xl font-black text-gold-400 tabular-nums mb-2"
                  >
                    ${savings.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </motion.p>
                  <p className="text-[11px] text-gold-500/50 font-bold uppercase tracking-widest">
                    ~{savingsPct}% below spot market
                  </p>
                </div>

                <p className="text-[9px] text-white/15 font-black uppercase tracking-widest text-center leading-relaxed">
                  Estimates based on historical sourcing differentials.<br />Actual savings vary by market conditions.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Process: The Golden Thread Narrative */}
      <section className="py-32 px-6 bg-[#05070a] relative overflow-hidden" ref={processRef}>
        <div className="max-w-4xl mx-auto relative">
          <div className="text-center mb-24">
            <div className="inline-block px-4 py-1.5 rounded-full border border-gold-500/20 bg-gold-500/5 text-gold-400 text-[11px] font-black uppercase tracking-[0.3em] mb-4">
              Operational Roadmap
            </div>
            <h2 className="font-display font-bold text-4xl lg:text-5xl text-white mb-6">
              <TextReveal>How It</TextReveal>{' '}
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.1 }}
                className="gradient-text-gold inline-block"
              >
                Works
              </motion.span>
            </h2>
            <p className="text-white/35 text-lg leading-relaxed">
              Our end-to-end execution framework ensures structural efficiency.
            </p>
          </div>

          <div className="relative pl-12 md:pl-0">
            {/* The Golden Thread Track */}
            <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-white/5 -translate-x-1/2 hidden md:block" />
            
            {/* The Active Progress Thread */}
            <motion.div 
              className="absolute left-6 md:left-1/2 top-0 w-px origin-top bg-gradient-to-b from-gold-400 to-gold-700 -translate-x-1/2 hidden md:block" 
              style={{ scaleY }}
            />
            
            <div className="space-y-32">
              {[
                { step: '01', title: 'Strategy & RFQ', desc: 'Secure alignment on material grading, volume metrics, and destination terminals across our trade nodes.' },
                { step: '02', title: 'Sourcing Intelligence', desc: 'Real-time extraction of producer capacity from verified origins within 24h window.' },
                { step: '03', title: 'Institutional Contracting', desc: 'Rigorous legal protocols and financial instrument verification (LC/SBLC) ensuring counterparty security.' },
                { step: '04', title: 'Operational Logistics', desc: 'Managed SGS/Intertek quality checkpoints and terminal management for cargo campaigns.' },
                { step: '05', title: 'Cargo Finalization', desc: 'Terminal arrival confirmation and post-delivery settlement orchestration.' },
              ].map((item, idx) => (
                <motion.div 
                  key={item.step}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 1, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className={`relative grid md:grid-cols-2 gap-16 item-center ${idx % 2 === 0 ? 'md:text-right' : ''}`}
                >
                  {/* Step Marker */}
                  <div className={`absolute left-0 top-0 w-16 h-16 rounded-2xl bg-black/80 backdrop-blur-xl border border-gold-500/30 flex items-center justify-center z-10 md:left-1/2 md:-translate-x-1/2 shadow-[0_0_40px_rgba(212,175,55,0.1)] group overflow-hidden`}>
                    <div className="noise-overlay" />
                    <span className="font-display font-black text-xl text-gold-400 relative z-10">{item.step}</span>
                  </div>

                  {/* Content Container */}
                  <div className={idx % 2 === 0 ? '' : 'md:col-start-2'}>
                    <h4 className="text-white font-display font-bold text-3xl mb-4 tracking-tighter">
                      {item.title}
                    </h4>
                    <p className="text-white/35 text-base leading-relaxed max-w-sm mx-auto md:mx-0 font-light">
                       {item.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA: Final Conversion */}
      <section className="py-32 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div 
            whileHover={{ y: -5 }}
            className="p-16 rounded-[48px] border border-white/5 bg-white/[0.01] text-center relative overflow-hidden group"
          >
            <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
            
            <h2 className="font-display font-bold text-4xl text-white mb-6">
              <TextReveal>Start a Conversation</TextReveal>
            </h2>
            <p className="text-white/40 mb-12 max-w-lg mx-auto text-lg">
              No obligation. Just direct access to global commodity markets from our MENA trade desk.
            </p>
            
            <MagneticButton>
              <Link 
                to="/contact" 
                className="inline-flex items-center gap-3 px-12 py-5 rounded-2xl bg-gold-400 text-black font-black hover:scale-105 transition-all shadow-[0_0_40px_rgba(245,158,11,0.15)] focus:ring-4 focus:ring-gold-400/30"
              >
                Contact Us <ArrowRight size={20} />
              </Link>
            </MagneticButton>

            <div className="mt-12 flex flex-wrap justify-center gap-6 opacity-30">
              {['ISO 9001 Certified', 'MENA Focused', 'SGS Protocols', 'Secure LC Settlement'].map(item => (
                <div key={item} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-white">
                  <CheckCircle2 size={12} className="text-gold-500" />
                  {item}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
    </PageTransition>
  )
}
