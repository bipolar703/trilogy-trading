# Live Commodity Prices Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a public `/prices` page that surfaces daily indicative commodity prices from the existing Alpha Vantage and FRED services already wired into the project.

**Architecture:** A new `Prices` page fetches all commodity prices in parallel on mount, displays them in a responsive grid of `PriceCard` components, and refreshes on demand. No new backend work — all data flows through existing `fetchCommodityPrice` and `fetchFredSeries` functions.

**Tech Stack:** React 18, TypeScript, framer-motion (`m` alias), react-i18next, Tailwind CSS (navy/gold design tokens), existing `src/services/alphaVantage.ts` and `src/services/fred.ts`.

## Global Constraints

- All components use `m` imported from `framer-motion` (NOT `motion`) — follow existing pattern
- Tailwind custom colors: `navy-850`, `navy-900`, `navy-950`, `gold-400`, `gold-500`
- Firebase imports are always dynamic/lazy — never on the critical path
- i18n: every visible string goes through `useTranslation()`; add keys to both `en.json` and `ar.json`
- Follow existing SEO pattern: add entry to `src/utils/seo.ts` `SEO_DATA` record
- No new npm packages

---

### Task 1: PriceCard component

**Files:**
- Create: `src/components/PriceCard.tsx`

**Interfaces:**
- Produces: `export default function PriceCard(props: PriceCardProps)` consumed by Task 2

- [ ] **Step 1: Create the component**

```tsx
// src/components/PriceCard.tsx
import { m } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export interface PriceCardProps {
  label: string
  proxy: string       // "Relates to: Urea / Fertilizers"
  value: string
  unit: string
  date: string
  change?: number
  isMock?: boolean
  loading?: boolean
}

export default function PriceCard({ label, proxy, value, unit, date, change = 0, isMock, loading }: PriceCardProps) {
  const up   = change > 0
  const down = change < 0

  return (
    <m.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative bg-navy-900 border border-white/[0.06] rounded-2xl p-5 flex flex-col gap-3 hover:border-gold-500/30 transition-colors duration-300"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/40 mb-0.5">
            {label}
          </p>
          <p className="text-[0.6875rem] text-white/30 font-light">{proxy}</p>
        </div>
        {isMock && (
          <span className="shrink-0 text-[0.625rem] font-mono uppercase tracking-wider text-white/30 border border-white/10 rounded px-1.5 py-0.5">
            indicative
          </span>
        )}
      </div>

      {/* Price */}
      {loading ? (
        <div className="h-8 w-24 bg-white/5 rounded animate-pulse" />
      ) : (
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black text-white font-mono tracking-tight">
            {value}
          </span>
          <span className="text-xs text-white/40 font-mono">{unit}</span>
        </div>
      )}

      {/* Change */}
      <div className="flex items-center justify-between">
        <div className={`flex items-center gap-1 text-xs font-mono font-bold ${up ? 'text-emerald-400' : down ? 'text-red-400' : 'text-white/40'}`}>
          {up ? <TrendingUp size={13} /> : down ? <TrendingDown size={13} /> : <Minus size={13} />}
          {change !== 0 ? `${up ? '+' : ''}${change.toFixed(2)}%` : '—'}
        </div>
        <span className="text-[0.625rem] font-mono text-white/25">{date}</span>
      </div>
    </m.div>
  )
}
```

- [ ] **Step 2: Verify it compiles**

```bash
npx tsc --noEmit
```
Expected: no errors in `src/components/PriceCard.tsx`

- [ ] **Step 3: Commit**

```bash
git add src/components/PriceCard.tsx
git commit -m "feat: add PriceCard component for commodity price display"
```

---

### Task 2: Prices page

**Files:**
- Create: `src/pages/Prices.tsx`

**Interfaces:**
- Consumes: `fetchCommodityPrice(commodity: CommodityType): Promise<CommodityPrice | null>` from `src/services/alphaVantage.ts`
- Consumes: `fetchFredSeries(seriesId: string): Promise<FredSeriesInfo | null>` from `src/services/fred.ts`
- Consumes: `PriceCard` from Task 1

- [ ] **Step 1: Create the page**

```tsx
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
        canonical={seo.canonical}
        ogImage={seo.ogImage}
      />

      <div className="min-h-screen bg-navy-950">
        {/* Hero */}
        <section className="pt-12 pb-16 px-6 border-b border-white/[0.04]">
          <div className="max-w-6xl mx-auto">
            <m.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-[0.6875rem] font-black uppercase tracking-[0.35em] text-gold-500 mb-4"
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
                <span className="text-[0.625rem] font-mono text-white/25">
                  {t('prices_page.updated')}: {state.lastFetched.toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Global market indices */}
        <section className="py-12 px-6">
          <div className="max-w-6xl mx-auto">
            <p className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/35 mb-6">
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
            <p className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/35 mb-6">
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

        {/* Disclaimer */}
        <section className="pb-16 px-6">
          <div className="max-w-6xl mx-auto">
            <p className="text-[0.6875rem] text-white/25 font-mono leading-relaxed">
              {t('prices_page.disclaimer')}
            </p>
          </div>
        </section>
      </div>
    </>
  )
}
```

- [ ] **Step 2: Verify it compiles**

```bash
npx tsc --noEmit
```
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add src/pages/Prices.tsx
git commit -m "feat: add Prices page with live commodity data"
```

---

### Task 3: Wire up route, nav, SEO, and i18n

**Files:**
- Modify: `src/App.tsx` — add `/prices` lazy route
- Modify: `src/components/Navbar.tsx` — add Prices to `NAV_KEYS`
- Modify: `src/data/siteData.ts` — add `/prices` to `NAV_LINKS`
- Modify: `src/utils/seo.ts` — add `/prices` SEO entry
- Modify: `src/i18n/en.json` — add `prices_page` keys
- Modify: `src/i18n/ar.json` — add Arabic `prices_page` keys

- [ ] **Step 1: Add route to App.tsx**

Find the lazy imports block (around line 27) and add:
```tsx
const Prices = lazy(() => import('./pages/Prices'))
```

Find the Routes block and add after the `/markets` route:
```tsx
<Route path="/prices" element={<Suspense fallback={<PageSpinner />}><Prices /></Suspense>} />
```

- [ ] **Step 2: Add to NAV_KEYS in Navbar.tsx**

Find `NAV_KEYS` (around line 31) and add:
```tsx
'/prices': 'nav.prices',
```

- [ ] **Step 3: Add to NAV_LINKS in siteData.ts**

Find `NAV_LINKS` and add `{ href: '/prices', label: 'Prices' }` after `/markets`.

- [ ] **Step 4: Add SEO entry to seo.ts**

In `SEO_DATA`, add after the `/markets` entry:
```ts
'/prices': {
  title: 'Commodity Prices — Brent, Urea, Steel, Gas Oil | Trilogy Trading',
  description:
    'Daily indicative commodity prices for Brent Crude, WTI, Natural Gas, Aluminium, Copper, Wheat, and fertilizer indices. Updated each trading day. Reference data for MENA commodity buyers.',
  keywords: [
    'commodity prices MENA',
    'brent crude price today',
    'urea price index',
    'fertilizer price daily',
    'aluminium price today',
    'commodity market MENA',
    'commodity price tracker Jordan',
  ],
  ogImage: `${BASE_URL}/hero/ship-side.webp`,
  canonical: `${BASE_URL}/prices`,
},
```

- [ ] **Step 5: Add i18n keys to en.json**

Add inside the top-level object:
```json
"prices_page": {
  "eyebrow": "Market Intelligence",
  "title1": "Commodity",
  "title2": "Prices",
  "subtitle": "Daily indicative prices for the commodities Trilogy sources — updated each trading session. All figures are reference indices, not transaction prices.",
  "refresh": "Refresh",
  "updated": "Updated",
  "section_global": "Global Market Indices",
  "section_fertilizer": "Fertilizer Price Indices (FRED)",
  "disclaimer": "All prices are indicative reference indices sourced from Alpha Vantage and the Federal Reserve Economic Database (FRED). They reflect global benchmarks, not Trilogy's transaction prices. Actual trade prices depend on origin, volume, Incoterms, and timing. Contact our trade desk for a firm offer."
}
```

- [ ] **Step 6: Add i18n keys to ar.json**

Add inside the top-level object:
```json
"prices_page": {
  "eyebrow": "ذكاء السوق",
  "title1": "أسعار",
  "title2": "السلع",
  "subtitle": "أسعار استرشادية يومية للسلع التي تُوفرها تريلوجي — تُحدَّث مع كل جلسة تداول. جميع الأرقام مؤشرات مرجعية وليست أسعار معاملات.",
  "refresh": "تحديث",
  "updated": "آخر تحديث",
  "section_global": "مؤشرات السوق العالمية",
  "section_fertilizer": "مؤشرات أسعار الأسمدة (FRED)",
  "disclaimer": "جميع الأسعار مؤشرات استرشادية مصدرها Alpha Vantage وقاعدة بيانات الاحتياطي الفيدرالي الاقتصادية (FRED). تعكس المعايير العالمية وليس أسعار معاملات تريلوجي. تتوقف الأسعار الفعلية على المصدر والحجم والإنكوترمز والتوقيت. تواصل مع مكتب التداول للحصول على عرض ملزم."
}
```

Also add to nav section of both files:
```json
"nav": {
  ...
  "prices": "Prices"   // en.json
}
```
```json
"nav": {
  ...
  "prices": "الأسعار"  // ar.json
}
```

- [ ] **Step 7: Verify and commit**

```bash
npx tsc --noEmit
```
Expected: no errors

```bash
git add src/App.tsx src/components/Navbar.tsx src/data/siteData.ts src/utils/seo.ts src/i18n/en.json src/i18n/ar.json
git commit -m "feat: wire /prices route, nav link, SEO, and i18n"
```

---

### Task 4: Manual verification

- [ ] Start dev server: `npm run dev`
- [ ] Navigate to `http://localhost:5173/prices`
- [ ] Confirm 6 global price cards render (may show mock data with "indicative" badge in dev without API keys)
- [ ] Confirm 2 fertilizer index cards render
- [ ] Click Refresh — loading spinner shows, cards update
- [ ] Switch to Arabic (`/ar`) — all text flips to Arabic, layout direction is RTL
- [ ] Check browser title reads "Commodity Prices — Brent, Urea, Steel, Gas Oil | Trilogy Trading"
- [ ] Confirm "Prices" appears in navbar

- [ ] **Final commit**

```bash
git add -u
git commit -m "feat(prices): complete live commodity prices page"
```
