import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import SEO from '@/components/SEO'
import { getSEO } from '@/utils/seo'
import { useStructuredData } from '@/hooks/useStructuredData'
import { m, AnimatePresence } from 'framer-motion'
import PageTransition from '@/components/PageTransition'
import {
  Search, X, ArrowRight, Shield, TrendingUp, BarChart3, FileText, Globe,
  Package, MapPin, Clock, Layers
} from 'lucide-react'
import { PRODUCT_CATEGORIES } from '@/data/siteData'
import { Link } from 'react-router-dom'
import MagneticButton from '@/components/MagneticButton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'

import { PRODUCT_META, SECTORS } from '@/data/productData'
import ProductCard from '@/components/ProductCard'

const TICKER_ITEMS = [
  { label: 'UREA·46N',      price: '$342.00', chg: '+0.4%', up: true  },
  { label: 'DAP/MAP',       price: '$580.00', chg: '+1.2%', up: true  },
  { label: 'REBAR·S500',    price: '$612.50', chg: '-0.2%', up: false },
  { label: 'HRC·MENA',      price: '$567.00', chg: '+0.3%', up: true  },
  { label: 'BRENT·CRUDE',   price: '$84.12',  chg: '+0.8%', up: true  },
  { label: 'NAT·GAS·MMBtu', price: '$2.85',   chg: '+3.4%', up: true  },
  { label: 'SULPHUR·99',    price: '$127.50', chg: '+1.1%', up: true  },
  { label: 'ALUMINIUM·LME', price: '$2,450',  chg: '-1.1%', up: false },
  { label: 'COPPER·LME',    price: '$9,180',  chg: '+0.5%', up: true  },
]

const SUPPLY_METRICS = [
  { icon: Package,   value: '6',      label: 'Commodity Sectors',    sub: 'Agriculture · Metals · Energy' },
  { icon: MapPin,    value: '12+',    label: 'Sourcing Countries',   sub: 'MENA · Asia · Europe'          },
  { icon: Globe,     value: '$2.4B',  label: 'Annual Volume',        sub: 'Institutional-grade supply'    },
  { icon: Layers,    value: '40+',    label: 'Product Grades',       sub: 'SGS · BV · Lloyd\'s certified' },
  { icon: Clock,     value: '14–45d', label: 'Lead Time',            sub: 'FOB · CIF · CFR · DAP'         },
]

export default function Products() {
  useStructuredData('/products')
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [activeSector, setActiveSector] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return PRODUCT_CATEGORIES.filter((cat) => {
      const m = PRODUCT_META[cat.id]
      const matchSearch =
        !q ||
        cat.title.toLowerCase().includes(q) ||
        m.specs.some((s: string) => s.toLowerCase().includes(q)) ||
        m.origin.some((o: string) => o.toLowerCase().includes(q))
      const matchSector = !activeSector || m.sector === activeSector
      return matchSearch && matchSector
    })
  }, [query, activeSector])

  return (
    <PageTransition>
      <div className="min-h-screen bg-navy-950 selection:bg-gold-400/25 selection:text-white">
        <SEO
          title={getSEO('/products').title}
          description={t('products_page.seo_desc', { defaultValue: 'Institutional commodity portfolio — fertilizers, metals, construction materials, energy products, and petrochemicals for MENA markets.' })}
          path="/products"
          keywords={getSEO('/products').keywords.join(', ')}
          dateModified="2026-06-24"
        />

        {/* ── Market Data Ticker ─────────────────────────────── */}
        <div
          className="h-10 bg-navy-950 border-b border-white/[0.06] overflow-hidden flex items-center relative z-40"
          aria-hidden="true"
        >
          <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-navy-950 to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-navy-950 to-transparent z-10 pointer-events-none" />
          <div className="animate-ticker" style={{ animationDuration: '60s' }}>
            {[0, 1].map(copy => (
              <div key={copy} className="flex items-center gap-10 shrink-0 px-10" aria-hidden={copy === 1}>
                <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-gold-400/70 whitespace-nowrap">
                  Indicative · Q2 2026
                </span>
                {TICKER_ITEMS.map(({ label, price, chg, up }) => (
                  <div key={label} className="flex items-center gap-2">
                    <span className="text-xs font-mono text-white/55 uppercase tracking-[0.15em]">{label}</span>
                    <span className="text-xs font-mono font-bold text-gold-400/90">{price}</span>
                    <span className={`text-xs font-mono font-bold ${up ? 'text-emerald-500/80' : 'text-red-500/80'}`}>{chg}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ── Hero ──────────────────────────────────────────── */}
        <section aria-label="Commodity portfolio overview" className="relative pt-32 pb-24 overflow-hidden">
          {/* Blueprint orthogonal grid */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `linear-gradient(var(--gold-50) 1px, transparent 1px), linear-gradient(90deg, var(--gold-50) 1px, transparent 1px)`,
              backgroundSize: '40px 40px',
              opacity: 0.03,
            }}
          />

          {/* Ambient glow — single, reduced radius */}
          <div className="hidden md:block absolute top-0 left-1/3 w-[500px] h-[350px] bg-gold-400/[0.018] rounded-full blur-[80px] pointer-events-none" />

          <div className="relative max-w-7xl mx-auto px-6">
            <div className="flex flex-col lg:flex-row items-start lg:items-center gap-10 xl:gap-16">

              {/* ── Left column: badge + headline + filters ── */}
              <div className="flex-1 min-w-0 space-y-8 text-center lg:text-left">

                {/* Live badge — above the fold on load, so a viewport-gated
                    framer-motion animation only delays first paint for free;
                    native CSS keyframe gives the same reveal with no JS gate. */}
                <div
                  className="animate-fade-slide inline-flex items-center gap-3 px-5 py-2.5 rounded-full border border-gold-400/15 bg-navy-800/70 shadow-[0_16px_40px_rgba(0,0,0,0.3)]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-gold-400/80" />
                  <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-400/80">{t('products_page.portfolio_badge')}</span>
                  <div className="w-px h-3 bg-white/10" />
                  <span className="text-xs font-mono text-white/55 tracking-widest">Q2 · 2026</span>
                </div>

                {/* Headline */}
                <div className="space-y-5">
                  <div className="border-b border-gold-400/[0.12] pb-5">
                    <h1 className="font-display font-black text-[clamp(44px,7vw,100px)] leading-[0.85] tracking-tighter text-white uppercase">
                      <span className="animate-fade-slide block">
                        {t('products_page.title1')}
                      </span>
                      <span className="animate-fade-slide block text-gold-400 italic font-serif mt-3 lowercase text-[0.8em]">
                        {t('products_page.title2')}
                      </span>
                    </h1>
                  </div>
                  <p className="animate-fade-slide text-base md:text-lg text-white/50 max-w-2xl leading-relaxed font-light italic font-serif lg:mx-0 mx-auto">
                    {t('products_page.subtitle')}
                  </p>
                </div>

                {/* Filter Console */}
                <m.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="space-y-3"
                >
                  <div className="relative group">
                    <label htmlFor="products-search" className="sr-only">Search commodities by grade, origin, or specification</label>
                    <Search
                      size={16}
                      className="absolute left-5 top-1/2 -translate-y-1/2 text-white/50 group-focus-within:text-gold-400 transition-colors duration-300 z-10"
                    />
                    <Input
                      id="products-search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t('products_page.search_placeholder', { defaultValue: 'Search by grade, origin, specification…' })}
                      className="w-full pl-12 pr-5 py-6 text-sm bg-navy-800/90 border-white/[0.08] focus:border-gold-400/40 rounded-2xl text-white placeholder:text-white/50 tracking-wide font-light uppercase focus-visible:ring-gold-400/20 h-14"
                    />
                    {query && (
                      <button
                        onClick={() => setQuery('')}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-white/50 hover:text-white/60 transition-colors flex items-center justify-center w-11 h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 rounded-lg"
                      >
                        <X size={12} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <Tabs
                    value={activeSector ?? 'all'}
                    onValueChange={(v) => setActiveSector(v === 'all' ? null : v)}
                  >
                    <TabsList className="bg-navy-800/90 border border-white/[0.07] rounded-2xl p-1.5 h-auto flex flex-wrap gap-1 w-full justify-start">
                      {SECTORS.map(({ id, labelKey, count }) => (
                        <TabsTrigger
                          key={String(id)}
                          value={id ?? 'all'}
                          className="relative rounded-xl px-5 py-3 text-xs font-black uppercase tracking-[0.25em] text-white/55 transition duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-gold-400/90 data-[state=active]:to-gold-500 data-[state=active]:text-black data-[state=active]:shadow-[0_4px_20px_var(--gold-25)] hover:text-white/70 border-0"
                        >
                          {t(labelKey)}
                          <span className={`ml-2 px-1.5 py-0.5 rounded-md text-xs font-mono font-black ${(id ?? 'all') === (activeSector ?? 'all') ? 'bg-black/15 text-black/60' : 'bg-white/5 text-white/50'}`}>
                            {count}
                          </span>
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </Tabs>
                </m.div>
              </div>

              {/* ── Right column: live market terminal ── */}
              <m.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="hidden lg:flex flex-col w-[320px] xl:w-[360px] shrink-0 bg-navy-950/95 border border-white/[0.07] rounded-2xl overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.6)]"
              >
                {/* Terminal header */}
                <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.05] bg-white/[0.015]">
                  <div className="flex items-center gap-2.5">
                    <div className="flex gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-white/10" />
                      <span className="w-2 h-2 rounded-full bg-white/10" />
                      <span className="w-2 h-2 rounded-full bg-white/10" />
                    </div>
                    <span className="text-xs font-mono text-white/55 uppercase tracking-[0.3em]">trilogy.market // reference</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-400/70" />
                    <span className="text-xs font-mono text-gold-400/70 uppercase tracking-widest">Q2 · 2026</span>
                  </div>
                </div>

                {/* Market rows */}
                <div className="px-5 py-1 divide-y divide-white/[0.04] flex-1">
                  {[
                    { sym: 'UREA_46N',    usd: '342.00', chg: '+0.4%', up: true,  tag: 'AGRI'  },
                    { sym: 'DAP / MAP',   usd: '580.00', chg: '+1.2%', up: true,  tag: 'AGRI'  },
                    { sym: 'REBAR_S500',  usd: '612.50', chg: '-0.2%', up: false, tag: 'STL'   },
                    { sym: 'HRC_MENA',    usd: '567.00', chg: '+0.3%', up: true,  tag: 'STL'   },
                    { sym: 'BRENT_CRUDE', usd: '84.12',  chg: '+0.8%', up: true,  tag: 'ENRG'  },
                    { sym: 'SULPHUR_99',  usd: '127.50', chg: '+1.1%', up: true,  tag: 'CHEM'  },
                  ].map(({ sym, usd, chg, up, tag }) => (
                    <div key={sym} className="flex items-center py-2.5 gap-2.5">
                      <span className="text-xs font-black uppercase tracking-[0.05em] text-white/55 w-9 shrink-0 tabular-nums">{tag}</span>
                      <span className="flex-1 text-xs font-mono font-bold text-white/55 truncate">{sym}</span>
                      <span className="text-xs font-mono font-bold text-white/75 tabular-nums">${usd}</span>
                      <span className={`text-xs font-mono font-black w-9 text-right tabular-nums shrink-0 ${up ? 'text-emerald-400' : 'text-red-400'}`}>{chg}</span>
                    </div>
                  ))}
                </div>

                {/* Terminal footer */}
                <div className="flex items-center justify-between px-5 py-2.5 border-t border-white/[0.04] bg-white/[0.01]">
                  <span aria-hidden="true" className="text-xs font-mono text-white/55 uppercase tracking-wider">Node TR-09 // MENA</span>
                  <span className="text-xs font-mono text-white/55 uppercase tracking-wider">Indicative — not a quotation</span>
                </div>
              </m.div>

            </div>
          </div>
        </section>

        {/* ── Supply Metrics Strip ───────────────────────────── */}
        <m.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          viewport={{ once: true }}
          className="max-w-7xl mx-auto px-6 mb-4"
        >
          <div className="flex flex-wrap items-center gap-x-0 border border-white/[0.06] rounded-2xl overflow-hidden divide-x divide-white/[0.06]">
            {SUPPLY_METRICS.map(({ icon: Icon, value, label, sub }) => (
              <div key={label} className="flex items-center gap-3 px-5 py-3 flex-1 min-w-[160px]">
                <Icon size={13} className="text-gold-400/50 shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-black font-mono text-white/80 leading-none tracking-tight tabular-nums">{value}</span>
                    <span className="text-xs font-black uppercase tracking-[0.18em] text-white/50 truncate">{label}</span>
                  </div>
                  <p className="text-xs font-mono text-white/50 mt-0.5 leading-tight truncate">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </m.div>

        {/* ── Premium Divider ────────────────────────────────── */}
        <div className="relative max-w-7xl mx-auto px-6 py-8 overflow-hidden">
          <m.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, ease: 'circOut' }}
            className="h-px bg-gradient-to-r from-transparent via-gold-400/30 to-transparent origin-center"
          />
          <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full border border-gold-400/20 bg-navy-950 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-gold-400/60 shadow-[0_0_8px_rgba(212,175,55,0.35)]" />
          </div>
        </div>

        {/* ── Result Header ──────────────────────────────────── */}
        <div className="max-w-7xl mx-auto px-6 pb-10 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.02] border border-white/[0.07] flex items-center justify-center shadow-xl group hover:border-gold-400/20 transition-colors">
              <Globe size={20} className="text-white/50 group-hover:text-gold-400/60 transition-colors" />
            </div>
            <div>
              <h2 className="text-xs font-black uppercase tracking-[0.5em] text-white/70">
                {activeSector
                  ? t(`products_page.sectors.${activeSector.toLowerCase()}`, { defaultValue: activeSector })
                  : t('products_page.institutional_portfolio')}
              </h2>
              <p role="status" aria-live="polite" className="text-xs font-mono text-white/50 uppercase tracking-widest mt-0.5 tabular-nums">
                {filtered.length} {filtered.length !== 1 ? t('products_page.verified_channels') : t('products_page.verified_channel')}
              </p>
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-4">
            <span aria-hidden="true" className="text-xs font-mono text-white/55 uppercase tracking-[0.3em]">Indicative · Q2 2026</span>
            <div className="w-px h-3 bg-white/10" />
            <span aria-hidden="true" className="text-xs font-mono text-white/55 uppercase tracking-widest">MENA · ASIA · EU</span>
          </div>
        </div>

        {/* ── Product Grid ───────────────────────────────────── */}
        <section aria-label="Commodity product catalog" className="max-w-7xl mx-auto px-6 pb-20 relative">
          <div
            className="absolute inset-0 pointer-events-none rounded-3xl"
            style={{
              backgroundImage: 'radial-gradient(circle, var(--gold-04) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <AnimatePresence>
            {filtered.length > 0 ? (
              <m.div key="grid" layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {filtered.map((cat, i) => (
                    <m.div
                      key={cat.id}
                      layout
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.25 }}
                    >
                      <ProductCard cat={cat} index={i} />
                    </m.div>
                  ))}
                </AnimatePresence>
              </m.div>
            ) : (
              <m.div
                key="empty"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-40 bg-navy-800/30 border border-dashed border-white/[0.05] rounded-[3rem] text-center relative overflow-hidden"
              >
                <div className="relative z-10">
                  <div className="w-20 h-20 rounded-[1.5rem] border border-white/[0.06] bg-white/[0.02] flex items-center justify-center mx-auto mb-8 shadow-inner">
                    <Search size={28} className="text-white/55" />
                  </div>
                  <h3 className="text-2xl font-black text-white/85 mb-3 tracking-tighter uppercase font-display">{t('products_page.empty_title')}</h3>
                  <p className="text-base text-white/50 max-w-sm mx-auto font-light leading-relaxed mb-4 italic font-serif">
                    {t('products_page.empty_desc')}
                  </p>
                  <div className="mb-12 min-h-[1.25rem] text-xs font-mono uppercase tracking-widest text-white/50">
                    {query && <span className="text-white/75">&ldquo;{query}&rdquo;</span>}
                    {query && activeSector && <span className="px-2">·</span>}
                    {activeSector && (
                      <span className="text-white/75">
                        {t(`products_page.sectors.${activeSector.toLowerCase()}`, { defaultValue: activeSector })}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <button
                      onClick={() => { setQuery(''); setActiveSector(null) }}
                      className="flex items-center gap-2 px-8 py-4 rounded-xl border border-gold-500/20 text-xs font-black uppercase tracking-[0.3em] text-white/50 hover:text-white hover:border-gold-500/40 hover:bg-gold-500/[0.04] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60"
                    >
                      <X size={12} className="shrink-0" />
                      {t('products_page.clear_filters')}
                    </button>
                    <Link
                      to="/contact"
                      className="px-8 py-4 rounded-xl bg-gold-400 text-black text-xs font-black uppercase tracking-[0.3em] hover:bg-gold-300 transition shadow-[0_12px_30px_var(--gold-20)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950"
                    >
                      {t('products_page.submit_custom_rfq')}
                    </Link>
                  </div>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </section>

        {/* ── Trade Standards Strip ──────────────────────────── */}
        <section aria-label="Trade certifications and standards" className="border-t border-white/[0.04] py-24 bg-navy-900/60 mt-8">
          <div className="max-w-7xl mx-auto px-6">
            <m.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="block text-xs font-mono font-bold uppercase tracking-[0.55em] text-gold-400/70 mb-3">{t('products_page.trade_infrastructure')}</span>
              <h3 className="text-3xl font-bold text-white/90 uppercase tracking-[0.08em] font-display">
                {t('products_page.institutional_standards')}
              </h3>
            </m.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { icon: Shield,   title: t('products_page.trade_standards.iso_title'),       desc: t('products_page.trade_standards.iso_desc')       },
                { icon: FileText, title: t('products_page.trade_standards.docs_title'),      desc: t('products_page.trade_standards.docs_desc')      },
                { icon: Globe,    title: t('products_page.trade_standards.incoterms_title'), desc: t('products_page.trade_standards.incoterms_desc') },
                { icon: BarChart3,title: t('products_page.trade_standards.intel_title'),     desc: t('products_page.trade_standards.intel_desc')     },
              ].map(({ icon: Icon, title, desc }, i) => (
                <m.div
                  key={title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  viewport={{ once: true }}
                  className="group relative flex flex-col p-8 rounded bg-white/[0.03] border border-white/[0.09] hover:border-white/[0.16] hover:bg-navy-900/70 transition-[border-color,background-color] duration-200 ease-out overflow-hidden"
                >
                  {/* Animated top accent — scaleX on hover */}
                  <span
                    aria-hidden
                    className="absolute top-0 left-0 right-0 h-px bg-gold-400/70 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out pointer-events-none"
                  />

                  {/* Ordinal + icon row */}
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-xs font-mono font-bold tracking-[0.2em] text-gold-400/70 group-hover:text-gold-400 transition-colors duration-300 tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <Icon size={15} className="text-white/[0.18] group-hover:text-gold-400/60 transition-colors duration-300" />
                  </div>

                  {/* Hairline rule */}
                  <div className="h-px bg-white/[0.07] mb-6" />

                  <h4 className="text-xs font-black uppercase tracking-[0.32em] text-white/75 group-hover:text-white/95 transition-colors duration-300 mb-3 leading-snug">{title}</h4>
                  <p className="text-[0.8125rem] text-white/55 group-hover:text-white/75 leading-relaxed font-light transition-colors duration-300">{desc}</p>
                </m.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ────────────────────────────────────────────── */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-gold-400/20 to-transparent" />
        <section aria-label="Request a commodity quote" className="relative py-40 px-6 overflow-hidden">
          {/* Crosshair grid background */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.025]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 16v8M16 20h8' stroke='%23d4af37' stroke-width='0.5'/%3E%3C/svg%3E")`,
              backgroundSize: '40px 40px',
            }}
          />
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <div
              className="hidden md:block absolute bottom-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] rounded-full blur-[180px]"
              style={{ background: 'radial-gradient(ellipse at 50% 100%, var(--gold-07) 0%, transparent 70%)' }}
            />
          </div>
          <div className="relative max-w-4xl mx-auto text-center space-y-10">
            <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full border border-gold-400/20 bg-gold-400/5">
              <TrendingUp size={12} className="text-gold-400" />
              <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-400">{t('products_page.cta.badge')}</span>
            </div>
            <h2 className="font-display font-black text-[clamp(36px,6.5vw,90px)] leading-[1.05] tracking-tighter text-white uppercase">
              <m.span
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                {t('products_page.cta.title1')}
              </m.span>{' '}
              <m.span
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="block text-gold-400 italic font-serif lowercase"
              >
                {t('products_page.cta.title2')}
              </m.span>
            </h2>
            <p className="text-lg text-white/50 max-w-2xl mx-auto leading-relaxed font-light italic font-serif">
              {t('products_page.cta.desc')}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-6">
              <MagneticButton>
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-3 px-10 py-5 rounded-2xl text-black text-xs font-black uppercase tracking-[0.3em] transition hover:scale-105 active:scale-95 shadow-[0_16px_50px_var(--gold-22)] focus:ring-4 focus:ring-gold-400/30"
                  style={{ background: 'linear-gradient(135deg, #f2ea79, #d9981e, #a67e33)' }}
                >
                  {t('products_page.cta.submit_rfq')}
                  <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform duration-400" />
                </Link>
              </MagneticButton>
              <Link
                to="/services"
                className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl border border-white/[0.09] bg-white/[0.02] text-white/55 hover:text-white hover:border-white/25 text-xs font-black uppercase tracking-[0.3em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60"
              >
                {t('products_page.cta.our_services')}
              </Link>
            </div>
          </div>
        </section>

        <div className="h-16" />
      </div>
    </PageTransition>
  )
}
