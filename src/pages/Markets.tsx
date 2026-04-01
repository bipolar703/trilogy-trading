import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Globe2, TrendingUp, Users, DollarSign, X, MapPin } from 'lucide-react'
import AnimatedHeader from '@/components/AnimatedHeader'
import PageTransition from '@/components/PageTransition'
import SEO from '@/components/SEO'
import { MENA_MARKETS } from '@/data/siteData'

const REGION_FILTERS = ['All', 'Gulf', 'Levant', 'North Africa'] as const

const VOLUME_STYLE: Record<string, { bar: string; badge: string }> = {
  'Very High': { bar: 'bg-emerald-500', badge: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' },
  'High':      { bar: 'bg-gold-500',    badge: 'text-gold-400 bg-gold-400/10 border-gold-400/20' },
  'Medium':    { bar: 'bg-slate-400',   badge: 'text-slate-300 bg-slate-300/10 border-slate-300/20' },
  'Low':       { bar: 'bg-slate-600',   badge: 'text-slate-500 bg-slate-500/10 border-slate-500/20' },
}
const VOLUME_PCT: Record<string, number> = { 'Very High': 95, 'High': 70, 'Medium': 45, 'Low': 20 }

const STATUS_STYLE: Record<string, string> = {
  active:   'text-emerald-400',
  emerging: 'text-amber-400',
}

function MarketCard({ market, index, onClick }: { market: typeof MENA_MARKETS[0]; index: number; onClick: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const vol = VOLUME_STYLE[market.tradeVolume] ?? VOLUME_STYLE['Medium']
  const pct  = VOLUME_PCT[market.tradeVolume] ?? 45

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    ref.current.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  const flagEmoji = market.flag.split('').map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join('')

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.04, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      onClick={onClick}
      className="group relative p-7 rounded-3xl bg-white/[0.02] border border-white/[0.05] hover:border-gold-500/25 transition-all duration-500 backdrop-blur-md cursor-pointer overflow-hidden"
    >
      {/* Spotlight */}
      <div
        className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-400 rounded-3xl"
        style={{ background: 'radial-gradient(300px circle at var(--mx,50%) var(--my,50%), rgba(212,175,55,0.07), transparent 80%)' }}
      />

      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <span className="text-3xl select-none leading-none">{flagEmoji}</span>
          <div>
            <h3 className="text-white font-bold text-lg leading-tight group-hover:text-gold-400 transition-colors duration-300">
              {market.name}
            </h3>
            <p className="text-[8px] font-black uppercase tracking-[0.3em] text-white/20 mt-0.5">{market.region}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className={`text-[8px] font-black uppercase tracking-widest ${STATUS_STYLE[market.status]}`}>
            ● {market.status}
          </span>
          <span className={`inline-flex px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border ${vol.badge}`}>
            {market.tradeVolume}
          </span>
        </div>
      </div>

      {/* Volume bar */}
      <div className="mb-5 space-y-1.5">
        <div className="flex justify-between text-[7px] font-black uppercase tracking-widest text-white/15">
          <span>Trade Activity</span>
          <span className="font-mono">{pct}%</span>
        </div>
        <div className="h-0.5 bg-white/[0.04] rounded-full overflow-hidden">
          <motion.div
            className={`h-full ${vol.bar} rounded-full`}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ delay: 0.3 + index * 0.04, duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Key commodities */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        {market.keyProducts.slice(0, 3).map(p => (
          <span key={p} className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] text-[8px] font-mono text-white/35 group-hover:border-gold-500/15 transition-colors">
            {p}
          </span>
        ))}
        {market.keyProducts.length > 3 && (
          <span className="px-2 py-0.5 rounded-md bg-white/[0.02] border border-white/[0.04] text-[8px] font-mono text-white/15">
            +{market.keyProducts.length - 3}
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-white/[0.04] group-hover:border-gold-500/10 transition-colors">
        <div className="flex items-center gap-1.5 text-[8px] font-mono text-white/20">
          <MapPin size={8} />
          <span>{market.currency}</span>
        </div>
        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="text-[8px] font-black uppercase tracking-widest text-gold-500/60">Explore</span>
          <ArrowUpRight size={11} className="text-gold-500/60" />
        </div>
      </div>
    </motion.div>
  )
}

export default function Markets() {
  const { t } = useTranslation()
  const [activeRegion, setActiveRegion] = useState<typeof REGION_FILTERS[number]>('All')
  const [selectedMarket, setSelectedMarket] = useState<typeof MENA_MARKETS[0] | null>(null)

  const filtered = activeRegion === 'All'
    ? MENA_MARKETS
    : MENA_MARKETS.filter(m => m.region === activeRegion)

  return (
    <PageTransition>
      <div className="min-h-screen bg-[#05070a]">
        <SEO
          title="MENA Markets | Trilogy Strategic Supply"
          description="Explore Trilogy Trading LLC's active markets across the MENA region — Jordan, Iraq, Saudi Arabia, Egypt, UAE and more."
          path="/markets"
        />

        <AnimatedHeader
          badge={t('markets_page.badge')}
          title={<><span className="text-white">{t('markets_page.title1')} </span><span className="gradient-text-gold">{t('markets_page.title2')}</span></>}
          subtitle={t('markets_page.subtitle')}
          minHeight="380px"
        />

        <main className="max-w-7xl mx-auto px-6 py-24">

          {/* Region filters */}
          <div className="flex flex-wrap gap-2 justify-center mb-16">
            {REGION_FILTERS.map(region => (
              <button
                key={region}
                onClick={() => setActiveRegion(region)}
                className={`relative px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
                  activeRegion === region
                    ? 'text-black shadow-[0_0_24px_rgba(212,175,55,0.3)]'
                    : 'bg-white/[0.03] border border-white/[0.07] text-white/35 hover:text-white/60 hover:border-white/15'
                }`}
              >
                {activeRegion === region && (
                  <motion.span
                    layoutId="region-pill"
                    className="absolute inset-0 rounded-full"
                    style={{ background: 'linear-gradient(135deg, #f2ea79, #d9981e)' }}
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{region}</span>
              </button>
            ))}
          </div>

          {/* Count label */}
          <div className="flex items-center gap-4 mb-8">
            <div className="h-px flex-1 bg-white/[0.04]" />
            <span className="text-[9px] font-black uppercase tracking-[0.4em] text-white/20">
              {filtered.length} Market{filtered.length !== 1 ? 's' : ''}
            </span>
            <div className="h-px flex-1 bg-white/[0.04]" />
          </div>

          {/* Market cards grid */}
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <AnimatePresence mode="popLayout">
              {filtered.map((market, idx) => (
                <MarketCard
                  key={market.id}
                  market={market}
                  index={idx}
                  onClick={() => setSelectedMarket(market)}
                />
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Summary stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-5"
          >
            {[
              { icon: Globe2,     label: 'Active Markets',    value: `${MENA_MARKETS.length}+` },
              { icon: TrendingUp, label: 'Combined GDP',       value: '$3T+' },
              { icon: Users,      label: 'Population Reach',   value: '400M+' },
              { icon: DollarSign, label: 'Avg. Response Time', value: '24h' },
            ].map(({ icon: Icon, label, value }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.6 }}
                className="group p-7 rounded-3xl bg-white/[0.02] border border-white/[0.05] hover:border-gold-500/20 text-center transition-all duration-400"
              >
                <div className="w-10 h-10 rounded-2xl bg-gold-500/10 border border-gold-500/15 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-500">
                  <Icon size={16} className="text-gold-500/70" />
                </div>
                <p className="text-3xl font-black text-white mb-1 font-display">{value}</p>
                <p className="text-[8px] font-black uppercase tracking-[0.3em] text-white/20">{label}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-24 p-12 md:p-16 rounded-[3rem] border border-white/[0.06] bg-white/[0.015] text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(212,175,55,0.05),transparent_60%)] pointer-events-none" />
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold-500/20 bg-gold-500/[0.04] text-gold-400/80 text-[9px] font-black uppercase tracking-[0.3em]">
                <TrendingUp size={11} />
                New Market Entry
              </div>
              <h2 className="font-display font-black text-3xl md:text-4xl text-white tracking-tight">
                Ready to enter a new market?
              </h2>
              <p className="text-white/35 max-w-lg mx-auto font-light text-base leading-relaxed">
                Our regional trade specialists provide end-to-end market entry support — from regulatory guidance to first-delivery logistics.
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl text-black font-black text-[11px] uppercase tracking-[0.25em] hover:scale-105 active:scale-95 transition-all shadow-[0_16px_40px_rgba(212,175,55,0.2)]"
                style={{ background: 'linear-gradient(135deg, #f2ea79, #d9981e)' }}
              >
                Request Market Entry Brief <ArrowRight size={16} />
              </Link>
            </div>
          </motion.div>
        </main>

        {/* Market detail modal */}
        <AnimatePresence>
          {selectedMarket && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedMarket(null)}
                className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50"
              />
              <motion.div
                initial={{ opacity: 0, y: 40, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.97 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="fixed inset-x-4 top-1/2 -translate-y-1/2 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-[560px] z-50 rounded-3xl bg-[#07090f] border border-white/[0.08] p-10 shadow-[0_40px_100px_rgba(0,0,0,0.7)]"
              >
                {/* Top accent */}
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent rounded-t-3xl" />

                {/* Close */}
                <button
                  onClick={() => setSelectedMarket(null)}
                  className="absolute top-5 right-5 w-8 h-8 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center text-white/30 hover:text-white hover:border-white/20 transition-all"
                >
                  <X size={14} />
                </button>

                {/* Flag + name */}
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-5xl leading-none select-none">
                    {selectedMarket.flag.split('').map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join('')}
                  </span>
                  <div>
                    <h2 className="text-2xl font-black text-white tracking-tight">{selectedMarket.name}</h2>
                    <p className="text-[9px] font-black uppercase tracking-[0.25em] text-gold-500/60 mt-0.5">
                      {selectedMarket.region} · {selectedMarket.currency}
                    </p>
                  </div>
                </div>

                {/* Highlight */}
                <p className="text-white/50 text-sm leading-relaxed mb-8 font-light italic border-l-2 border-gold-500/30 pl-4">
                  {selectedMarket.highlight}
                </p>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-3 mb-8">
                  {[
                    { label: 'GDP', value: selectedMarket.gdp },
                    { label: 'Population', value: selectedMarket.population },
                    { label: 'Trade Volume', value: selectedMarket.tradeVolume },
                  ].map(s => (
                    <div key={s.label} className="text-center p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                      <p className="text-white font-black text-base">{s.value}</p>
                      <p className="text-[8px] font-black uppercase tracking-widest text-white/25 mt-1">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Key products */}
                <div className="mb-8">
                  <p className="text-[8px] font-black uppercase tracking-[0.3em] text-white/25 mb-3">Key Commodities</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedMarket.keyProducts.map(p => (
                      <span key={p} className="px-3 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/20 text-[9px] text-gold-300 font-bold">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <Link
                  to={`/contact?product=${selectedMarket.keyProducts[0].toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setSelectedMarket(null)}
                  className="flex items-center justify-center gap-2.5 w-full py-4 rounded-2xl text-black font-black text-[11px] uppercase tracking-widest hover:opacity-90 transition-opacity"
                  style={{ background: 'linear-gradient(135deg, #f2ea79, #d9981e)' }}
                >
                  Request Quote for {selectedMarket.name} <ArrowRight size={14} />
                </Link>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  )
}
