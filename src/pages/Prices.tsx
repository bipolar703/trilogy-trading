// src/pages/Prices.tsx
import { useEffect, useState } from 'react'
import { m } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { RefreshCw } from 'lucide-react'
import SEO from '@/components/SEO'
import PriceCard from '@/components/PriceCard'
import { fetchCommodityPrice, CommodityType, CommodityPrice } from '@/services/alphaVantage'
import { fetchFredSeries, FredSeriesInfo } from '@/services/fred'
import { getSEO } from '@/utils/seo'

const AV_COMMODITIES: { id: CommodityType; label: string; proxy: string }[] = [
  { id: 'BRENT',       label: 'Brent Crude',    proxy: 'Fuel Oil / Gas Oil' },
  { id: 'WTI',         label: 'WTI Crude',       proxy: 'Petrochemicals' },
  { id: 'NATURAL_GAS', label: 'Natural Gas',      proxy: 'Urea / Fertilizers' },
  { id: 'ALUMINUM',    label: 'Aluminium',        proxy: 'Metals / Construction' },
  { id: 'COPPER',      label: 'Copper',           proxy: 'Industrial Metals' },
  { id: 'WHEAT',       label: 'Wheat',            proxy: 'Agricultural Inputs' },
]

const FRED_SERIES: { id: string; label: string; proxy: string }[] = [
  { id: 'WPU0651',         label: 'Nitrogenous Fertilizer PPI', proxy: 'Urea / DAP pricing pressure' },
  { id: 'PCU325311325311', label: 'Fertilizer Manufacturing',    proxy: 'Input cost index' },
]

interface PricesState {
  av: Record<string, CommodityPrice | null>
  fred: Record<string, FredSeriesInfo | null>
  loading: boolean
  lastFetched: Date | null
}

export default function Prices() {
  const { t } = useTranslation()
  const seo = getSEO('/prices')

  const [state, setState] = useState<PricesState>({
    av: {},
    fred: {},
    loading: true,
    lastFetched: null,
  })

  async function fetchAll() {
    setState(prev => ({ ...prev, loading: true }))

    const [avResults, fredResults] = await Promise.all([
      Promise.all(AV_COMMODITIES.map(c => fetchCommodityPrice(c.id))),
      Promise.all(FRED_SERIES.map(s => fetchFredSeries(s.id))),
    ])

    const av: Record<string, CommodityPrice | null> = {}
    AV_COMMODITIES.forEach((c, i) => { av[c.id] = avResults[i] })

    const fred: Record<string, FredSeriesInfo | null> = {}
    FRED_SERIES.forEach((s, i) => { fred[s.id] = fredResults[i] })

    setState({ av, fred, loading: false, lastFetched: new Date() })
  }

  useEffect(() => { void fetchAll() }, [])

  return (
    <>
      <SEO
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords.join(', ')}
        path="/prices"
        image={seo.ogImage}
      />

      <div className="min-h-screen bg-navy-950">
        {/* Hero */}
        <section className="pt-12 pb-16 px-6 border-b border-white/[0.04]">
          <div className="max-w-6xl mx-auto">
            <m.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs font-black uppercase tracking-[0.35em] text-gold-500 mb-4"
            >
              {t('prices_page.eyebrow')}
            </m.p>
            <m.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl font-black text-white leading-tight mb-3"
            >
              {t('prices_page.title1')}{' '}
              <span className="text-gold-400">{t('prices_page.title2')}</span>
            </m.h1>
            <m.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-white/50 text-base max-w-xl mb-6"
            >
              {t('prices_page.subtitle')}
            </m.p>

            <div className="flex items-center gap-4">
              <button
                onClick={() => void fetchAll()}
                disabled={state.loading}
                className="flex items-center gap-2 text-xs font-mono text-gold-400 border border-gold-500/30 rounded-lg px-3 py-1.5 hover:bg-gold-500/10 transition-colors disabled:opacity-40"
              >
                <RefreshCw size={12} className={state.loading ? 'animate-spin' : ''} />
                {t('prices_page.refresh')}
              </button>
              {state.lastFetched && (
                <span className="text-xs font-mono text-white/55">
                  {t('prices_page.updated')}: {state.lastFetched.toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Global market indices */}
        <section className="py-12 px-6">
          <div className="max-w-6xl mx-auto">
            <p className="text-xs font-black uppercase tracking-[0.3em] text-white/50 mb-6">
              {t('prices_page.section_global')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {AV_COMMODITIES.map(c => {
                const data = state.av[c.id]
                return (
                  <PriceCard
                    key={c.id}
                    label={c.label}
                    proxy={c.proxy}
                    value={data?.value ?? '—'}
                    unit={data?.unit ?? ''}
                    date={data?.date ?? ''}
                    change={data?.change ?? 0}
                    isMock={false}
                    loading={state.loading}
                  />
                )
              })}
            </div>
          </div>
        </section>

        {/* Fertilizer indices */}
        <section className="py-12 px-6 border-t border-white/[0.04]">
          <div className="max-w-6xl mx-auto">
            <p className="text-xs font-black uppercase tracking-[0.3em] text-white/50 mb-6">
              {t('prices_page.section_fertilizer')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {FRED_SERIES.map(s => {
                const data = state.fred[s.id]
                return (
                  <PriceCard
                    key={s.id}
                    label={s.label}
                    proxy={s.proxy}
                    value={data?.latestValue ?? '—'}
                    unit={data?.units ?? ''}
                    date={data?.lastUpdated ?? ''}
                    change={data?.change ?? 0}
                    isMock={data?.isMockData ?? true}
                    loading={state.loading}
                  />
                )
              })}
            </div>
          </div>
        </section>

        {/* How to read these numbers. The page was 155 words of ticker and a
            disclaimer — nothing a search engine or an AI assistant could answer
            a procurement question from. This explains what the benchmarks are
            and what separates them from a quotation. */}
        <section className="py-12 px-6 border-t border-white/[0.04]">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              {t('prices_page.context.title')}
            </h2>
            <p className="text-white/70 leading-relaxed">
              {t('prices_page.context.intro')}
            </p>
            <h3 className="text-lg font-bold text-white/90 pt-2">
              {t('prices_page.context.benchmark_title')}
            </h3>
            <p className="text-white/70 leading-relaxed">
              {t('prices_page.context.benchmark_body')}
            </p>
            <h3 className="text-lg font-bold text-white/90 pt-2">
              {t('prices_page.context.quote_title')}
            </h3>
            <p className="text-white/70 leading-relaxed">
              {t('prices_page.context.quote_body')}
            </p>
            <h3 className="text-lg font-bold text-white/90 pt-2">
              {t('prices_page.context.factors_title')}
            </h3>
            <ul className="text-white/70 leading-relaxed space-y-2 list-disc ps-5">
              {(t('prices_page.context.factors', { returnObjects: true, defaultValue: [] }) as string[])
                .map((f, i) => <li key={i}>{f}</li>)}
            </ul>
          </div>
        </section>

        {/* Disclaimer */}
        <section className="pb-16 px-6">
          <div className="max-w-6xl mx-auto">
            <p className="text-xs text-white/50 font-mono leading-relaxed">
              {t('prices_page.disclaimer')}
            </p>
          </div>
        </section>
      </div>
    </>
  )
}
