import { useRef, useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { getSEO } from '@/utils/seo'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Globe2, TrendingUp, Users, DollarSign, X, MapPin, Zap } from 'lucide-react'
import PageTransition from '@/components/PageTransition'
import SEO from '@/components/SEO'
import { MENA_MARKETS } from '@/data/siteData'
import { useStructuredData } from '@/hooks/useStructuredData'

const REGION_FILTERS = ['All', 'Gulf', 'Levant', 'North Africa'] as const

const REGION_FILTER_KEYS: Record<typeof REGION_FILTERS[number], string> = {
  'All':          'markets_page.region_all',
  'Gulf':         'markets_page.region_gulf',
  'Levant':       'markets_page.region_levant',
  'North Africa': 'markets_page.region_north_africa',
}

const REGION_LABEL_KEYS: Record<string, string> = {
  'Gulf':         'markets_page.region_gulf',
  'Levant':       'markets_page.region_levant',
  'North Africa': 'markets_page.region_north_africa',
}

const VOLUME_LABEL_KEYS: Record<string, string> = {
  'Very High': 'markets_page.volume_very_high',
  'High':      'markets_page.volume_high',
  'Medium':    'markets_page.volume_medium',
  'Low':       'markets_page.volume_low',
}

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

const REGION_COLORS: Record<string, string> = {
  Gulf:         'text-gold-400 bg-gold-400/10 border-gold-400/20',
  Levant:       'text-sky-400 bg-sky-400/10 border-sky-400/20',
  'North Africa': 'text-amber-400 bg-amber-400/10 border-amber-400/20',
}

function MarketCard({ market, index, onClick }: { market: typeof MENA_MARKETS[0]; index: number; onClick: () => void }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDivElement>(null)
  const vol = VOLUME_STYLE[market.tradeVolume] ?? VOLUME_STYLE['Medium']
  const pct  = VOLUME_PCT[market.tradeVolume] ?? 45
  const regionColor = REGION_COLORS[market.region] ?? REGION_COLORS['Gulf']
  const localizedProducts = t(`markets_page.market_key_products.${market.id}`, { returnObjects: true })
  const keyProducts = Array.isArray(localizedProducts) ? localizedProducts as string[] : market.keyProducts

  const rafRef = useRef(0)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick() }
  }
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      if (ref.current) {
        ref.current.style.setProperty('--mx', `${x}px`)
        ref.current.style.setProperty('--my', `${y}px`)
      }
    })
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
      role="button"
      tabIndex={0}
      aria-haspopup="dialog"
      aria-label={market.name}
      onKeyDown={handleKeyDown}
      onMouseMove={handleMouseMove}
      onClick={onClick}
      className="group relative p-7 rounded-2xl bg-navy-900 border border-white/[0.06] hover:border-gold-400/20 transition-[border-color,box-shadow,transform] duration-300 cursor-pointer overflow-hidden focus-visible:ring-2 focus-visible:ring-gold-400/60 focus-visible:outline-none focus-visible:rounded-sm"
    >
      {/* Spotlight */}
      <div
        className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-400 rounded-2xl"
        style={{ background: 'radial-gradient(300px circle at var(--mx,50%) var(--my,50%), var(--gold-06), transparent 80%)' }}
      />

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl select-none leading-none">{flagEmoji}</span>
            <h3 className="font-black text-2xl text-white leading-none group-hover:text-gold-400 transition-colors duration-300">
              {market.name}
            </h3>
          </div>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[0.6875rem] font-black uppercase tracking-[0.2em] ${regionColor}`}>
            {t(REGION_LABEL_KEYS[market.region] ?? 'markets_page.region_gulf')}
          </span>
        </div>
        <span className={`text-[0.6875rem] font-black uppercase tracking-widest ${STATUS_STYLE[market.status]}`}>
          ● {t(`markets_page.status_${market.status}`)}
        </span>
      </div>

      {/* Data chips — GDP + Population */}
      <div className="flex gap-2 mb-5">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06]">
          <DollarSign size={9} className="text-gold-500/50" />
          <span className="text-xs font-black text-white/50 tracking-wide">{market.gdp}</span>
          <span className="text-[0.6875rem] font-black uppercase tracking-widest text-white/50">GDP</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06]">
          <Users size={9} className="text-gold-500/50" />
          <span className="text-xs font-black text-white/50 tracking-wide">{market.population}</span>
          <span className="text-[0.6875rem] font-black uppercase tracking-widest text-white/50">{t('markets_page.pop_abbr')}</span>
        </div>
      </div>

      {/* Key products */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        {keyProducts.slice(0, 3).map(p => (
          <span key={p} className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] text-[0.6875rem] font-mono text-white/60 group-hover:border-gold-500/15 transition-colors">
            {p}
          </span>
        ))}
        {keyProducts.length > 3 && (
          <span className="px-2 py-0.5 rounded-md bg-white/[0.02] border border-white/[0.04] text-[0.6875rem] font-mono text-white/50">
            +{keyProducts.length - 3}
          </span>
        )}
      </div>

      {/* Highlight */}
      <p className="text-[0.6875rem] text-white/55 leading-relaxed font-light italic mb-5">
        <span aria-hidden="true" className="text-gold-400/30 font-serif not-italic mr-1.5">"</span>
        {t(`markets_page.market_highlights.${market.id}`, market.highlight)}
      </p>

      {/* Trade volume bar */}
      <div className="space-y-1.5 mb-5">
        <div className="flex justify-between text-[0.6875rem] font-black uppercase tracking-widest text-white/60">
          <span>{t('markets_page.trade_activity')}</span>
          <span className={`${vol.badge.split(' ')[0]} font-black`}>{t(VOLUME_LABEL_KEYS[market.tradeVolume] ?? 'markets_page.volume_medium')}</span>
        </div>
        <div className="h-0.5 bg-white/[0.04] rounded-full overflow-hidden">
          <motion.div
            className={`h-full w-full origin-left ${vol.bar} rounded-full`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: pct / 100 }}
            transition={{ delay: 0.3 + index * 0.04, duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-white/[0.04] group-hover:border-gold-500/10 transition-colors">
        <div className="flex items-center gap-1.5 text-[0.6875rem] font-mono text-white/50">
          <MapPin size={8} />
          <span>{market.currency}</span>
        </div>
        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="text-[0.6875rem] font-black uppercase tracking-widest text-gold-500/60">{t('markets_page.explore')}</span>
          <ArrowUpRight size={11} className="text-gold-500/60" />
        </div>
      </div>
    </motion.div>
  )
}

function WhyMENASection() {
  const { t } = useTranslation()

  const stats = [
    { value: '$3.2T', label: t('markets_page.combined_gdp'), desc: t('markets_page.why_stat_desc_gdp'), icon: DollarSign },
    { value: '400M+', label: t('markets_page.consumers'), desc: t('markets_page.why_stat_desc_pop'), icon: Users },
    { value: '3', label: t('markets_page.continents'), desc: t('markets_page.why_stat_desc_geo'), icon: Globe2 },
  ]

  return (
    <div className="my-24">
      <div className="text-center mb-14">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold-500/20 bg-gold-500/[0.04] text-gold-400/80 text-[0.6875rem] font-black uppercase tracking-[0.3em] mb-6"
        >
          <Zap size={11} />
          {t('markets_page.why_mena_badge')}
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display font-black text-3xl md:text-4xl text-white tracking-tight"
        >
          {t('markets_page.why_title')}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-4 text-white/60 max-w-xl mx-auto text-sm leading-relaxed font-light"
        >
          {t('markets_page.why_desc')}
        </motion.p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-10 sm:gap-20 pt-6 border-t border-white/[0.04]">
        {stats.map(({ value, label, desc }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.55, delay: 0.15 + i * 0.1 }}
            className="text-center"
          >
            <p className="font-display font-black text-5xl text-white tracking-tight leading-none mb-2">{value}</p>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-gold-400/70 mb-1">{label}</p>
            <p className="text-[0.6875rem] text-white/60 font-light">{desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function TradeOpportunitiesSection() {
  const { t } = useTranslation()

  const TRADE_PCTS = [92, 88, 80, 65, 55, 72]
  type TradeRow = { country: string; demand: string[]; focus: string }
  const opportunities = (t('markets_page.trade_opportunities_data', { returnObjects: true }) as TradeRow[])
    .map((row, i) => ({ ...row, pct: TRADE_PCTS[i] }))

  return (
    <div className="my-24">
      <div className="flex items-center gap-4 mb-10">
        <div className="h-px flex-1 bg-white/[0.04]" />
        <motion.span
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-white/50 whitespace-nowrap"
        >
          {t('markets_page.trade_opportunities')}
        </motion.span>
        <div className="h-px flex-1 bg-white/[0.04]" />
      </div>

      <div className="space-y-3">
        {opportunities.map(({ country, demand, focus, pct }, i) => (
          <motion.div
            key={country}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: i * 0.07 }}
            className="group flex items-center gap-5 p-5 rounded-xl bg-navy-900 border border-white/[0.05] hover:border-gold-400/15 transition duration-300"
          >
            <div className="w-28 shrink-0">
              <p className="font-black text-white text-sm group-hover:text-gold-400 transition-colors duration-300">{country}</p>
              <p className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-white/50 mt-0.5">{focus}</p>
            </div>
            <div className="flex flex-wrap gap-1.5 flex-1">
              {demand.map(d => (
                <span key={d} className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] text-[0.6875rem] font-mono text-white/60 group-hover:border-gold-500/15 transition-colors">
                  {d}
                </span>
              ))}
            </div>
            <div className="shrink-0 hidden md:block">
              <span className={`px-2 py-1 rounded-md text-[0.6875rem] font-black uppercase tracking-[0.2em] border ${
                pct >= 80 ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' :
                pct >= 60 ? 'text-gold-400 bg-gold-400/10 border-gold-400/20' :
                            'text-sky-400 bg-sky-400/10 border-sky-400/20'
              }`}>
                {pct >= 80 ? t('markets_page.trade_label_high') : pct >= 60 ? t('markets_page.trade_label_active') : t('markets_page.trade_label_growth')}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default function Markets() {
  useStructuredData('/markets')
  const { t } = useTranslation()
  const [activeRegion, setActiveRegion] = useState<typeof REGION_FILTERS[number]>('All')
  const [selectedMarket, setSelectedMarket] = useState<typeof MENA_MARKETS[0] | null>(null)

  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!selectedMarket) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setSelectedMarket(null); return }
      if (e.key !== 'Tab') return
      const modal = modalRef.current
      if (!modal) return
      const focusable = Array.from(
        modal.querySelectorAll<HTMLElement>('a[href], button, [tabindex]:not([tabindex="-1"])')
      ).filter(el => !el.hidden)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus() }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    const timer = setTimeout(() => {
      modalRef.current?.querySelector<HTMLElement>('button[aria-label="Close"]')?.focus()
    }, 30)
    return () => { document.removeEventListener('keydown', onKey); clearTimeout(timer) }
  }, [selectedMarket])

  const filtered = activeRegion === 'All'
    ? MENA_MARKETS
    : MENA_MARKETS.filter(m => m.region === activeRegion)

  return (
    <PageTransition>
      <div className="min-h-screen bg-navy-950">
        <SEO
          title="MENA Markets | Trilogy Strategic Supply"
          description="Explore Trilogy Trading LLC's active markets across the MENA region — Jordan, Iraq, Saudi Arabia, Egypt, UAE and more."
          path="/markets"
          keywords={getSEO('/markets').keywords.join(', ')}
          dateModified="2026-04-22"
        />

        {/* ── Custom hero ──────────────────────────────────────── */}
        <div
          className="relative overflow-hidden border-b border-white/[0.05]"
          style={{ minHeight: '420px' }}
        >
          {/* background radial */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,var(--gold-07),transparent_55%)] pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(212,175,55,0.04),transparent_55%)] pointer-events-none" />
          {/* dot pattern */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.025) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          <div className="relative max-w-7xl mx-auto px-6 pt-32 pb-24 flex flex-col items-start">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold-500/20 bg-gold-500/[0.04] text-gold-400/80 text-[0.6875rem] font-black uppercase tracking-[0.3em] mb-8"
            >
              <Globe2 size={11} />
              {t('markets_page.badge')}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-display font-black text-5xl md:text-7xl text-white tracking-tight leading-none mb-6"
            >
              MENA{' '}
              <em className="not-italic text-gold-400 italic">{t('markets_page.hero_title_suffix')}</em>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-white/60 max-w-lg text-base leading-relaxed font-light"
            >
              {t('markets_page.subtitle')}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap items-center gap-6 gap-y-4 mt-10"
            >
              <div className="text-center">
                <p className="font-display font-black text-2xl text-white">{MENA_MARKETS.length}+</p>
                <p className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/50 mt-0.5">{t('markets_page.active_markets')}</p>
              </div>
              <div className="w-px h-8 bg-white/[0.1] hidden sm:block" />
              <div className="text-center">
                <p className="font-display font-black text-2xl text-white">$3.2T</p>
                <p className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/50 mt-0.5">{t('markets_page.combined_gdp')}</p>
              </div>
              <div className="w-px h-8 bg-white/[0.1] hidden sm:block" />
              <div className="text-center">
                <p className="font-display font-black text-2xl text-white">400M+</p>
                <p className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/50 mt-0.5">{t('markets_page.consumers')}</p>
              </div>
            </motion.div>
          </div>
        </div>

        <main className="max-w-7xl mx-auto px-6 py-20">

          {/* Region filters */}
          <div className="flex flex-wrap gap-2 justify-center mb-14">
            {REGION_FILTERS.map(region => (
              <button
                key={region}
                onClick={() => setActiveRegion(region)}
                className={`relative px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition duration-300 ${
                  activeRegion === region
                    ? 'text-black shadow-[0_0_24px_var(--gold-30)]'
                    : 'bg-white/[0.03] border border-white/[0.07] text-white/60 hover:text-white/80 hover:border-white/15'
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
                <span className="relative z-10">{t(REGION_FILTER_KEYS[region])}</span>
              </button>
            ))}
          </div>

          {/* Count label */}
          <div className="flex items-center gap-4 mb-8">
            <div className="h-px flex-1 bg-white/[0.04]" />
            <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-white/50">
              {filtered.length !== 1 ? t('markets_page.markets_count_other', { count: filtered.length }) : t('markets_page.markets_count_one', { count: filtered.length })}
            </span>
            <div className="h-px flex-1 bg-white/[0.04]" />
          </div>

          {/* Market cards grid */}
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence>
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

          {/* Why MENA section */}
          <WhyMENASection />

          {/* Trade opportunities section */}
          <TradeOpportunitiesSection />

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-8 p-12 md:p-16 rounded-[3rem] border border-white/[0.06] bg-white/[0.015] text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,var(--gold-05),transparent_60%)] pointer-events-none" />
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold-500/20 bg-gold-500/[0.04] text-gold-400/80 text-[0.6875rem] font-black uppercase tracking-[0.3em]">
                <TrendingUp size={11} />
                {t('markets_page.new_market_entry_badge')}
              </div>
              <h2 className="font-display font-black text-3xl md:text-4xl text-white tracking-tight">
                {t('markets_page.new_market_entry_title')}
              </h2>
              <p className="text-white/60 max-w-lg mx-auto font-light text-base leading-relaxed">
                {t('markets_page.new_market_entry_desc')}
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl text-black font-black text-[0.6875rem] uppercase tracking-[0.25em] hover:scale-105 active:scale-95 transition shadow-[0_16px_40px_var(--gold-20)]"
                style={{ background: 'linear-gradient(135deg, #f2ea79, #d9981e)' }}
              >
                {t('markets_page.request_brief')} <ArrowRight size={16} />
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
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="markets-modal-title"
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
                  aria-label="Close"
                  className="absolute top-5 right-5 w-11 h-11 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center text-white/55 hover:text-white hover:border-white/20 transition"
                >
                  <X size={14} />
                </button>

                {/* Flag + name */}
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-5xl leading-none select-none">
                    {selectedMarket.flag.split('').map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join('')}
                  </span>
                  <div>
                    <h2 id="markets-modal-title" className="text-2xl font-black text-white tracking-tight">{selectedMarket.name}</h2>
                    <p className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-gold-500/60 mt-0.5">
                      {selectedMarket.region} · {selectedMarket.currency}
                    </p>
                  </div>
                </div>

                {/* Highlight */}
                <p className="relative text-white/50 text-sm leading-relaxed mb-8 font-light italic pl-4">
                  <span aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-gold-400 opacity-70" />
                  {t(`markets_page.market_highlights.${selectedMarket.id}`, selectedMarket.highlight)}
                </p>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-3 mb-8">
                  {[
                    { label: t('markets_page.modal_gdp'), value: selectedMarket.gdp },
                    { label: t('markets_page.modal_population'), value: selectedMarket.population },
                    { label: t('markets_page.modal_trade_volume'), value: t(VOLUME_LABEL_KEYS[selectedMarket.tradeVolume] ?? 'markets_page.volume_medium') },
                  ].map(s => (
                    <div key={s.label} className="text-center p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                      <p className="text-white font-black text-base">{s.value}</p>
                      <p className="text-[0.6875rem] font-black uppercase tracking-widest text-white/50 mt-1">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Key products */}
                {(() => {
                  const lp = t(`markets_page.market_key_products.${selectedMarket.id}`, { returnObjects: true })
                  const modalProducts = Array.isArray(lp) ? lp as string[] : selectedMarket.keyProducts
                  return (
                    <div className="mb-8">
                      <p className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/50 mb-3">{t('markets_page.modal_key_commodities')}</p>
                      <div className="flex flex-wrap gap-2">
                        {modalProducts.map(p => (
                          <span key={p} className="px-3 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/20 text-[0.6875rem] text-gold-300 font-bold">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                })()}

                {/* CTA */}
                <Link
                  to={`/contact?product=${selectedMarket.keyProducts[0].toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setSelectedMarket(null)}
                  className="flex items-center justify-center gap-2.5 w-full py-4 rounded-2xl text-black font-black text-[0.6875rem] uppercase tracking-widest hover:opacity-90 transition-opacity"
                  style={{ background: 'linear-gradient(135deg, #f2ea79, #d9981e)' }}
                >
                  {t('markets_page.modal_cta', { name: selectedMarket.name })} <ArrowRight size={14} />
                </Link>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  )
}
