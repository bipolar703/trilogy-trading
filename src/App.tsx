import { Routes, Route, useLocation } from 'react-router'
import { useEffect, useState, lazy, Suspense } from 'react'
import { useFooterInView } from '@/hooks/useFooterInView'
import { useHeroCtaInView } from '@/hooks/useHeroCtaInView'
import { generateBreadcrumbSchema, getBreadcrumbsForPath } from '@/utils/schema'
import { localeFromPath, localizedPath } from '@/utils/localePath'
import { setLanguage } from '@/i18n'
import { AnimatePresence, m, LazyMotion, domAnimation } from 'framer-motion'
// import. Deferring them created a load-timing race: on a slower connection the
// feature chunk arrived after the user had already scrolled, so `whileInView`
// reveals never fired and below-the-fold sections (footer, product pages, etc.)
// stayed stuck at their `initial: opacity 0` state — i.e. invisible. Bundling
// domAnimation guarantees whileInView + layout/layoutId animations work from
// the first paint. domMax adds only drag and pan gesture support on top of
// domAnimation — grepping the codebase for drag/pan usage turns up nothing,
// so it was pure dead weight in a bundle every page pays to parse and eval.
import { useTranslation } from 'react-i18next'
import { reportErrors, reportWebVitals } from '@/lib/analytics'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import SmoothScroll from '@/components/SmoothScroll'
import WhatsAppButton from '@/components/WhatsAppButton'
const TradeDeskWidget = lazy(() => import('@/components/TradeDeskWidget'))
const CookieBanner     = lazy(() => import('@/components/CookieBanner'))
const PWAInstallPrompt = lazy(() => import('@/components/PWAInstallPrompt'))
import ScrollToTop from '@/components/ScrollToTop'
import ErrorBoundary from '@/components/ErrorBoundary'
import NavigationProgress from '@/components/NavigationProgress'
import { MessageSquare, X } from 'lucide-react'

const Home     = lazy(() => import('./pages/Home'))
const Products = lazy(() => import('./pages/Products'))
const Services = lazy(() => import('./pages/Services'))
const Markets  = lazy(() => import('./pages/Markets'))
const About    = lazy(() => import('./pages/About'))
const Contact  = lazy(() => import('./pages/Contact'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const SRFProduct    = lazy(() => import('./pages/SRFProduct'))
const Projects = lazy(() => import('./pages/Projects'))
const Blog     = lazy(() => import('./pages/Blog'))
const BlogPost = lazy(() => import('./pages/BlogPost'))
const BlogAdmin = lazy(() => import('./pages/BlogAdmin'))
const Login    = lazy(() => import('./pages/Login'))
const Prices   = lazy(() => import('./pages/Prices'))
const AdminRFQ = lazy(() => import('./pages/AdminRFQ'))
const NotFound = lazy(() => import('./pages/NotFound'))
const DatasheetPrint = lazy(() => import('./pages/DatasheetPrint'))
const UreaJordan            = lazy(() => import('./pages/landing/UreaJordan'))
const SteelRebarMENA        = lazy(() => import('./pages/landing/SteelRebarMENA'))
const DAPFertilizerSupplier = lazy(() => import('./pages/landing/DAPFertilizerSupplier'))
const HDPESupplierMENA      = lazy(() => import('./pages/landing/HDPESupplierMENA'))
const CommodityBrokerJordan = lazy(() => import('./pages/landing/CommodityBrokerJordan'))
const JordanPozzolanaEgypt  = lazy(() => import('./pages/landing/JordanPozzolanaEgypt'))

const LOCALES = ['en', 'ar'] as const

/**
 * Every publicly indexable page, rendered once per language. English keeps the
 * bare path; Arabic gets the /ar prefix, which is what gives the Arabic half of
 * the site a URL that hreflang can point at and a crawler can index.
 */
const PUBLIC_PAGES: ReadonlyArray<readonly [string, React.ComponentType]> = [
  ['/', Home],
  ['/products', Products],
  ['/products/srf', SRFProduct],
  ['/products/:productId', ProductDetail],
  ['/services', Services],
  ['/projects', Projects],
  ['/markets', Markets],
  ['/prices', Prices],
  ['/about', About],
  ['/contact', Contact],
  ['/blog', Blog],
  ['/blog/:slug', BlogPost],
  ['/buy-urea-jordan', UreaJordan],
  ['/steel-rebar-supplier-mena', SteelRebarMENA],
  ['/dap-fertilizer-supplier', DAPFertilizerSupplier],
  ['/hdpe-supplier-mena', HDPESupplierMENA],
  ['/commodity-broker-jordan', CommodityBrokerJordan],
  ['/jordan-pozzolana-egypt', JordanPozzolanaEgypt],
]

/**
 * The URL is the source of truth for language. Without this the detector would
 * restore a stored preference and /ar/products could render in English — which
 * is exactly what a crawler would then index under the Arabic URL.
 */
function LocaleFromPath() {
  const { pathname } = useLocation()
  const locale = localeFromPath(pathname)
  useEffect(() => { void setLanguage(locale) }, [locale])
  return null
}

const GRAIN_BG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`

function PageLoader() {
  return (
    <div data-page-loader className="fixed inset-0 z-[9998] bg-[#050d1a] flex flex-col items-center justify-center gap-8">
      <img src="/logo-en.svg" alt="" width={220} height={60} style={{ opacity: 0.9 }} />
      <div className="w-48 h-[2px] rounded-full overflow-hidden" style={{ background: 'rgba(212,175,55,0.15)' }}>
        <div
          className="h-full w-[40%] rounded-full"
          style={{ background: '#d4af37', animation: 'pl-sweep 1.4s cubic-bezier(0.4,0,0.6,1) infinite' }}
        />
      </div>
    </div>
  )
}

export default function App() {
  const { t } = useTranslation()
  const location = useLocation()
  // Tracks whether the real TradeDeskWidget has been mounted.
  // Starts false — the shell button is shown instead. On first click the real
  // widget mounts with the panel already open, keeping it off the critical path.
  const [tradeDeskMounted, setTradeDeskMounted] = useState(false)
  const [tradeDeskDismissed, setTradeDeskDismissed] = useState(false)
  const footerInView = useFooterInView()
  // On mobile the hero's stacked CTA buttons sit in the same fixed bottom
  // band as the Trade Desk / WhatsApp buttons — fade the widgets out while
  // the CTAs are in view instead of permanently covering "Request a Quote".
  const heroCtaInView = useHeroCtaInView()

  // Footer sits right after <main> in the flow. On the very first cold load,
  // the routed page is still behind its per-route Suspense (PageLoader
  // fallback, which is `position: fixed` and so contributes 0 height to
  // <main>) — Footer briefly sits directly under the navbar, then jumps down
  // by the page's full height once the lazy chunk resolves. That's a huge,
  // real layout shift Chrome's CLS metric counts even though PageLoader's
  // opaque overlay hides it visually. Delay Footer's first mount until
  // <main> actually has laid-out content, so the jump never happens.
  // Only matters once per app boot — subsequent route navigations already
  // have real content in <main> throughout (AnimatePresence keeps the
  // outgoing page mounted until the incoming one is ready).
  const [firstContentReady, setFirstContentReady] = useState(false)
  useEffect(() => {
    if (firstContentReady) return
    const mainEl = document.getElementById('main-content')
    if (!mainEl) return
    // main is a flex-1 child, so its scrollHeight reflects flexbox-stretched
    // space (roughly a full viewport) even with zero real content — a height
    // threshold can never reliably tell "loading" from "loaded". Check for
    // the PageLoader fallback's absence instead: deterministic, no guessing.
    const check = () => !mainEl.querySelector('[data-page-loader]')
    if (check()) { setFirstContentReady(true); return }
    const observer = new MutationObserver(() => {
      if (check()) { setFirstContentReady(true); observer.disconnect() }
    })
    observer.observe(mainEl, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [firstContentReady])

  // <html dir/lang> is kept in sync centrally in src/i18n.ts (at module load for
  // the first paint, and on every languageChanged event) so it stays correct on
  // a hard refresh before React mounts.

  // Dismiss the HTML preloader once React has mounted.
  useEffect(() => {
    const el = document.getElementById('page-loader')
    if (el) { el.style.opacity = '0'; el.style.pointerEvents = 'none'; el.classList.add('done') }
  }, [])

  // Report Core Web Vitals once on mount (CLS, INP, LCP, FCP, TTFB).
  useEffect(() => { reportWebVitals(); reportErrors() }, [])

  // Prefetch all route chunks on idle so page navigations are instant.
  useEffect(() => {
    // Not during prerender capture: each import() injects <link rel=modulepreload>
    // tags that the snapshot would bake into every static page, so real visitors
    // would fetch ~16 other routes' chunks at High priority before first paint.
    if ((window as unknown as Record<string, unknown>).__IS_PRERENDERING__ === true) return
    const prefetch = () => {
      import('./pages/Products'); import('./pages/Services'); import('./pages/About')
      import('./pages/Contact');  import('./pages/Projects'); import('./pages/Markets')
      import('./pages/Prices');   import('./pages/Blog')
    }
    // ponytail: rIC falls back to setTimeout for Safari
    if ('requestIdleCallback' in window) requestIdleCallback(prefetch, { timeout: 3000 })
    else setTimeout(prefetch, 2000)
  }, [])

  // App Check / reCAPTCHA is NOT initialized globally — recaptcha__en.js is
  // ~750 KB and 1.7 s of mobile CPU. Every Firestore entry point calls
  // initAppCheck() itself (blog.ts, Track, leadsService, blogGenerator), so
  // pages that never touch Firestore never pay for reCAPTCHA.

  // Global BreadcrumbList — injected on every route change so all pages
  // (including the 404, etc.) carry navigation context for AI crawlers.
  useEffect(() => {
    const items = getBreadcrumbsForPath(location.pathname)
    if (!items) return

    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.setAttribute('data-breadcrumb', 'global')
    script.textContent = JSON.stringify(generateBreadcrumbSchema(items))
    document.head.appendChild(script)

    return () => {
      document.head.querySelectorAll('script[data-breadcrumb="global"]').forEach((s) => s.remove())
    }
  }, [location.pathname])

  // Print route for the build-time datasheet PDFs (ADR-0001): no navbar,
  // footer, widgets or Lenis — anything rendered here ends up inside the PDF.
  if (location.pathname.startsWith('/datasheets/')) {
    return (
      <Suspense fallback={<PageLoader />}>
        <Routes location={location}>
          <Route path="/datasheets/:id" element={<DatasheetPrint />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    )
  }

  return (
    <LazyMotion features={domAnimation}>
    <SmoothScroll>
      <div className="flex flex-col min-h-screen bg-navy-850">
        {/* Grain texture — mix-blend-overlay removed: it forced GPU compositing on every
            scroll frame. At 0.03 opacity the visual difference without blend mode is nil. */}
        <div
          className="fixed inset-0 pointer-events-none z-[100] opacity-[0.03] hidden md:block"
          style={{ backgroundImage: GRAIN_BG }}
        />
        
        {/* Skip-to-content link for keyboard/screen-reader users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-gold-500 focus:text-black focus:text-sm focus:font-bold focus:outline-none"
        >
          Skip to main content
        </a>

        <NavigationProgress />

        <ScrollToTop />
        <Navbar />
      <main
        id="main-content"
        // Home hides the LiveTicker (Navbar.tsx), shrinking the fixed header by
        // its 40px band — this padding must shrink to match or a gap opens
        // between navbar and content.
        className={`flex-1 ${location.pathname === '/' ? 'pt-20 lg:pt-24' : 'pt-32 lg:pt-36'}`}
      >
        <ErrorBoundary>
          {/* AnimatePresence is the outer boundary so route exits animate while
              the new chunk downloads. Each Route wraps its own Suspense so the
              old page stays visible (and exits cleanly) instead of being
              replaced by a global spinner on every navigation. */}
          {/* mode="sync": both exit and enter animate simultaneously.
              PageTransition sets position:absolute on the exiting page so it's
              taken out of flow — the entering page never causes a layout shift. */}
          <LocaleFromPath />
          <AnimatePresence mode="sync">
            <Routes location={location} key={location.pathname}>
              {PUBLIC_PAGES.flatMap(([routePath, Page]) =>
                LOCALES.map((lng) => (
                  <Route
                    key={`${lng}:${routePath}`}
                    path={localizedPath(routePath, lng)}
                    element={<Suspense fallback={<PageLoader />}><Page /></Suspense>}
                  />
                )),
              )}
              {/* Private tooling — English only, and kept out of the sitemap. */}
              <Route path="/login"      element={<Suspense fallback={<PageLoader />}><Login /></Suspense>} />
              <Route path="/admin/rfqs" element={<Suspense fallback={<PageLoader />}><AdminRFQ /></Suspense>} />
              <Route path="/blog/admin" element={<Suspense fallback={<PageLoader />}><BlogAdmin /></Suspense>} />
              <Route path="*"          element={<Suspense fallback={<PageLoader />}><NotFound /></Suspense>} />
            </Routes>
          </AnimatePresence>
        </ErrorBoundary>
      </main>
      {firstContentReady && <Footer />}
      <WhatsAppButton hidden={heroCtaInView} />
      {tradeDeskMounted ? (
        <Suspense fallback={null}>
          <TradeDeskWidget defaultOpen />
        </Suspense>
      ) : !tradeDeskDismissed && (
        // Lightweight shell button — visually identical to the real toggle.
        // Mounts the real widget only on first click, keeping it off the critical path.
        <div
          className="fixed bottom-24 right-5 z-50 flex items-center gap-1 transition-opacity duration-300"
          style={{
            opacity: footerInView || heroCtaInView ? 0 : 1,
            pointerEvents: footerInView || heroCtaInView ? 'none' : 'auto',
          }}
        >
          <m.button
            onClick={() => setTradeDeskMounted(true)}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.93 }}
            className="flex items-center gap-2.5 px-5 py-3.5 rounded-2xl shadow-xl transition-shadow"
            style={{
              background: 'var(--gradient-gold-btn)',
              boxShadow: 'var(--shadow-gold)',
            }}
            aria-label={t('chat.open_button')}
          >
            <MessageSquare size={17} className="text-black" />
            <span className="text-sm font-bold tracking-wide text-black">{t('chat.open_button')}</span>
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          </m.button>
          <button
            onClick={() => setTradeDeskDismissed(true)}
            className="relative w-6 h-6 flex items-center justify-center rounded-full bg-black/40 text-white/60 hover:bg-black/60 hover:text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/70 focus-visible:ring-offset-1 focus-visible:ring-offset-black/50"
            aria-label="Dismiss Trade Desk button"
          >
            <span className="absolute -inset-2.5" aria-hidden="true" />
            <X size={12} />
          </button>
        </div>
      )}
      <Suspense fallback={null}><CookieBanner /></Suspense>
      <Suspense fallback={null}><PWAInstallPrompt /></Suspense>
    </div>
    </SmoothScroll>
    </LazyMotion>
  )
}
