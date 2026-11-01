import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import SEO from '@/components/SEO'
import { getSEO } from '@/utils/seo'
import { useStructuredData } from '@/hooks/useStructuredData'
import { m } from 'framer-motion'
import PageTransition from '@/components/PageTransition'
import { Search, X, ArrowRight, Shield, TrendingUp, BarChart3, FileText, Globe } from 'lucide-react'
import { PRODUCT_CATEGORIES } from '@/data/siteData'
import { Link } from 'react-router-dom'
import MagneticButton from '@/components/MagneticButton'
import { Input } from '@/components/ui/input'
import { PRODUCT_META, SECTORS } from '@/data/productData'
import ProductCard from '@/components/ProductCard'
import { responsiveImg } from '@/utils/responsiveImage'

const normalizeSearch = (value: string) => value.normalize('NFKC').toLocaleLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').trim()

export default function Products() {
  useStructuredData('/products')
  const { t, i18n } = useTranslation()
  const [query, setQuery] = useState('')
  const [activeSector, setActiveSector] = useState<string | null>(null)
  const resetFilters = () => { setQuery(''); setActiveSector(null) }

  const searchMatches = useMemo(() => {
    const terms = normalizeSearch(query).split(/\s+/).filter(Boolean)
    return PRODUCT_CATEGORIES.filter((cat) => {
      const meta = PRODUCT_META[cat.id]
      const translatedItems = t(`products.${cat.id}.items`, { returnObjects: true, defaultValue: cat.items })
      const searchable = normalizeSearch([
        cat.title, cat.subtitle, ...cat.items, meta.description, ...meta.specs, ...meta.origin,
        t(`products.${cat.id}.title`, cat.title), t(`products.${cat.id}.subtitle`, cat.subtitle),
        ...(Array.isArray(translatedItems) ? translatedItems : []),
        t(`products_page.sectors.${meta.sector.toLowerCase()}`),
      ].join(' '))
      return terms.every(term => searchable.includes(term))
    })
  }, [query, t])
  const filtered = searchMatches.filter(cat => !activeSector || PRODUCT_META[cat.id].sector === activeSector)

  return (
    <PageTransition>
      <div className="min-h-screen bg-navy-950 selection:bg-gold-400/25 selection:text-white">
        <SEO title={getSEO('/products').title} description={t('products_page.seo_desc')}
          path="/products" keywords={getSEO('/products').keywords.join(', ')} dateModified="2026-09-10" />

        <section aria-labelledby="portfolio-title" className="max-w-7xl mx-auto px-6 pt-8 pb-8 lg:pt-16 lg:pb-12">
          <div className="grid lg:grid-cols-[1.3fr_0.7fr] gap-10 lg:gap-16 items-center">
            <div>
              <p className="text-xs font-mono tracking-[0.16em] uppercase text-gold-400 mb-5">{t('products_page.portfolio_badge')}</p>
              <h1 id="portfolio-title" className="font-display font-bold text-[clamp(2.5rem,5.6vw,5.5rem)] leading-[0.98] tracking-tight text-white">
                <span className="block">{t('products_page.title1')}</span>
                <span className="block mt-2 font-serif italic text-gold-400 text-[0.76em]">{t('products_page.title2')}</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70">{t('products_page.catalog.intro')}</p>
              <div className="flex flex-wrap gap-x-6 gap-y-3 mt-6 text-sm text-white/70">
                <span><strong className="font-mono font-medium text-white tabular-nums">{PRODUCT_CATEGORIES.length.toLocaleString(i18n.resolvedLanguage)}</strong> {t('products_page.catalog.categories')}</span>
                <span><strong className="font-mono font-medium text-white tabular-nums">{(SECTORS.length - 1).toLocaleString(i18n.resolvedLanguage)}</strong> {t('products_page.catalog.sectors')}</span>
                <Link to="/contact" className="inline-flex items-center gap-2 text-gold-400 hover:text-gold-200 transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold-400 rounded-xs">
                  {t('products_page.request_quote')}<ArrowRight size={16} aria-hidden="true" className="rtl:rotate-180" />
                </Link>
              </div>
            </div>
            <figure className="hidden lg:block relative overflow-hidden rounded-xl border border-white/10">
              <img src="/hero/port.webp" {...responsiveImg('/hero/port.webp', '420px')} alt={t('products_page.catalog.port_alt')}
                width={640} height={480} fetchPriority="high" className="w-full aspect-4/3 object-cover" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy-950 via-navy-950/80 to-transparent px-6 pt-16 pb-5">
                <p className="text-xs font-mono tracking-[0.12em] text-gold-400 uppercase">{t('products_page.catalog.image_label')}</p>
                <p className="mt-2 text-sm text-white/90">{t('products_page.catalog.image_caption')}</p>
              </figcaption>
            </figure>
          </div>
        </section>

        <section aria-labelledby="catalog-heading" className="max-w-7xl mx-auto px-6 pb-16">
          <div data-hero-ctas className="border-t border-white/15 pt-8">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_24rem] md:items-center gap-5 mb-6">
              <div>
                <h2 id="catalog-heading" className="font-display text-3xl font-semibold text-white">{t('products_page.catalog.heading')}</h2>
                <p className="mt-1 text-sm text-white/60">{t('products_page.catalog.hint')}</p>
              </div>
              <div className="relative w-full md:w-96">
                <label htmlFor="products-search" className="sr-only">{t('products_page.catalog.search_label')}</label>
                <Search size={18} aria-hidden="true" className="absolute inset-s-4 top-1/2 -translate-y-1/2 text-white/60 pointer-events-none" />
                <Input id="products-search" type="search" value={query} onChange={e => setQuery(e.target.value)}
                  placeholder={t('products_page.search_placeholder')} aria-controls="product-results"
                  className="h-12 ps-11 pe-12 rounded-lg bg-white/4 border-white/20 text-sm text-white placeholder:text-white/55 focus-visible:ring-gold-400/60 [&::-webkit-search-cancel-button]:appearance-none" />
                {query && <button type="button" onClick={() => { setQuery(''); document.getElementById('products-search')?.focus() }} aria-label={t('products_page.catalog.clear_search')}
                  className="absolute inset-e-1 top-1 h-10 w-10 flex items-center justify-center text-white/70 hover:text-white rounded-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold-400">
                  <X size={16} aria-hidden="true" />
                </button>}
              </div>
            </div>
            <div role="group" aria-label={t('products_page.catalog.filter_label')} className="flex flex-wrap gap-2">
              {SECTORS.map(({ id, labelKey }) => {
                const count = searchMatches.filter(cat => !id || PRODUCT_META[cat.id].sector === id).length
                const selected = activeSector === id
                return <button type="button" key={id ?? 'all'} aria-pressed={selected} aria-controls="product-results" onClick={() => setActiveSector(id)}
                  className={`inline-flex items-center gap-2 min-h-11 px-4 py-2 rounded-md border text-sm font-medium transition-colors duration-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950 active:translate-y-px ${selected ? 'bg-gold-400 border-gold-400 text-navy-950' : 'bg-transparent border-white/15 text-white/70 hover:border-white/35 hover:text-white'}`}>
                  {t(labelKey)}<span className={`font-mono text-xs tabular-nums ${selected ? 'text-navy-950/75' : 'text-white/55'}`}>{count}</span>
                </button>
              })}
            </div>
            <div className="flex items-center justify-between gap-4 min-h-16 py-3">
              <p role="status" aria-live="polite" aria-atomic="true" className="text-sm text-white/60">
                {t('products_page.catalog.result_count', { count: filtered.length, total: PRODUCT_CATEGORIES.length })}
              </p>
              {(query || activeSector) && <button type="button" onClick={resetFilters}
                className="inline-flex items-center gap-2 min-h-11 text-sm text-gold-400 hover:text-gold-200 rounded-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold-400">
                <X size={14} aria-hidden="true" />{t('products_page.clear_filters')}
              </button>}
            </div>
          </div>
          <div id="product-results">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map(cat => <ProductCard key={cat.id} cat={cat} />)}
              </div>
            ) : (
              <div className="px-6 py-16 text-center rounded-xl border border-dashed border-white/20 bg-white/2">
                <Search size={28} aria-hidden="true" className="mx-auto mb-5 text-gold-400" />
                <h3 className="font-display text-3xl font-semibold text-white">{t('products_page.empty_title')}</h3>
                <p className="mt-3 mx-auto max-w-md text-white/65 leading-relaxed">{t('products_page.catalog.empty_help')}</p>
                {query && <p className="mt-3 text-sm text-white/80 wrap-break-word">“{query}”</p>}
                <Link to="/contact" className="inline-flex items-center gap-2 mt-6 min-h-11 text-gold-400 hover:text-gold-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold-400 rounded-xs">
                  {t('products_page.submit_custom_rfq')}<ArrowRight size={16} aria-hidden="true" className="rtl:rotate-180" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* ── Trade Standards Strip ──────────────────────────── */}
        <section aria-label="Trade certifications and standards" className="border-t border-white/4 py-16 bg-navy-900/60">
          <div className="max-w-7xl mx-auto px-6">
            <m.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-start mb-8"
            >
              <span className="block text-xs font-mono font-bold uppercase tracking-[0.35em] text-gold-400/70 mb-3">{t('products_page.trade_infrastructure')}</span>
              <h3 className="text-3xl font-bold text-white/90 uppercase tracking-[0.2em] font-display">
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
                  className="group relative flex flex-col p-8 rounded-2xl bg-white/3 border border-white/9 hover:border-white/16 hover:bg-navy-900/70 transition-[border-color,background-color] duration-200 ease-out overflow-hidden"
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
                    <Icon size={15} className="text-white/18 group-hover:text-gold-400/60 transition-colors duration-300" />
                  </div>

                  {/* Hairline rule */}
                  <div className="h-px bg-white/[0.07] mb-6" />

                  <h4 className="text-sm font-black uppercase tracking-[0.2em] text-white/90 group-hover:text-white transition-colors duration-300 mb-3 leading-snug">{title}</h4>
                  <p className="text-[0.8125rem] text-white/55 group-hover:text-white/75 leading-relaxed font-light transition-colors duration-300">{desc}</p>
                </m.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ────────────────────────────────────────────── */}
        <div className="h-px w-full bg-linear-to-r from-transparent via-gold-400/20 to-transparent" />
        <section aria-label="Request a commodity quote" className="relative py-24 px-6 overflow-hidden">
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <div
              className="hidden md:block absolute bottom-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] rounded-full blur-[180px]"
              style={{ background: 'radial-gradient(ellipse at 50% 100%, var(--gold-07) 0%, transparent 70%)' }}
            />
          </div>
          <div className="relative max-w-4xl mx-auto text-center space-y-10">
            {/* Block wrapper: v4 space-y spaces via this child's margin-bottom, which an
                inline-flex badge would absorb into its line box (shows under RTL line-height). */}
            <div>
              <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full border border-gold-400/20 bg-gold-400/5">
                <TrendingUp size={12} className="text-gold-400" />
                <span className="text-xs font-black uppercase tracking-[0.35em] text-gold-400">{t('products_page.cta.badge')}</span>
              </div>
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
            <p className="text-lg text-white/55 max-w-2xl mx-auto leading-relaxed font-normal">
              {t('products_page.cta.desc')}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-6">
              <MagneticButton>
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-3 px-10 py-5 rounded-2xl text-black text-sm font-semibold transition hover:brightness-110 active:scale-[0.98] shadow-[0_16px_50px_var(--gold-22)] focus:ring-4 focus:ring-gold-400/30"
                  style={{ background: 'linear-gradient(135deg, #f2ea79, #d9981e, #a67e33)' }}
                >
                  {t('products_page.cta.submit_rfq')}
                  <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform duration-400" />
                </Link>
              </MagneticButton>
              <Link
                to="/services"
                className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl border border-white/9 bg-white/2 text-white/55 hover:text-white hover:border-white/25 text-xs font-black uppercase tracking-[0.35em] transition focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold-400/60"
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
