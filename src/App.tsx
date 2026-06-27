import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect, useState, lazy, Suspense } from 'react'
import { initAppCheck } from '@/lib/firebase'
import { generateBreadcrumbSchema, getBreadcrumbsForPath } from '@/utils/schema'
import { AnimatePresence, m, LazyMotion, domMax } from 'framer-motion'

// Load the animation features EAGERLY (bundled), not via a deferred dynamic
// import. Deferring them created a load-timing race: on a slower connection the
// feature chunk arrived after the user had already scrolled, so `whileInView`
// reveals never fired and below-the-fold sections (footer, product pages, etc.)
// stayed stuck at their `initial: opacity 0` state — i.e. invisible. Bundling
// domMax guarantees whileInView + layout animations work from the first paint.
import { useTranslation } from 'react-i18next'
import { reportWebVitals } from '@/lib/analytics'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import CustomCursor from '@/components/CustomCursor'
import SmoothScroll from '@/components/SmoothScroll'
import { useTouchDevice } from '@/hooks/useTouchDevice'
import WhatsAppButton from '@/components/WhatsAppButton'
const TradeDeskWidget = lazy(() => import('@/components/TradeDeskWidget'))
const CookieBanner     = lazy(() => import('@/components/CookieBanner'))
const PWAInstallPrompt = lazy(() => import('@/components/PWAInstallPrompt'))
import ScrollToTop from '@/components/ScrollToTop'
import ErrorBoundary from '@/components/ErrorBoundary'
import { MessageSquare, X } from 'lucide-react'

const Home     = lazy(() => import('./pages/Home'))
const Products = lazy(() => import('./pages/Products'))
const Services = lazy(() => import('./pages/Services'))
const Markets  = lazy(() => import('./pages/Markets'))
const About    = lazy(() => import('./pages/About'))
const Contact  = lazy(() => import('./pages/Contact'))
const Track    = lazy(() => import('./pages/Track'))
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
const UreaJordan            = lazy(() => import('./pages/landing/UreaJordan'))
const SteelRebarMENA        = lazy(() => import('./pages/landing/SteelRebarMENA'))
const DAPFertilizerSupplier = lazy(() => import('./pages/landing/DAPFertilizerSupplier'))
const HDPESupplierMENA      = lazy(() => import('./pages/landing/HDPESupplierMENA'))
const CommodityBrokerJordan = lazy(() => import('./pages/landing/CommodityBrokerJordan'))

function PageSpinner() {
  return (
    <div className="min-h-[calc(100dvh-8rem)] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-gold-500/20 border-t-gold-500 rounded-full animate-spin" />
    </div>
  )
}

export default function App() {
  const { t } = useTranslation()
  const location = useLocation()
  const isTouch = useTouchDevice()
  // Tracks whether TradeDeskWidget (and its 282 KB Gemini chunk) has been mounted.
  // Starts false — the shell button is shown instead. On first click the real
  // widget mounts with the panel already open, saving Gemini from the critical path.
  const [tradeDeskMounted, setTradeDeskMounted] = useState(false)
  const [tradeDeskDismissed, setTradeDeskDismissed] = useState(false)
  // AI Trade Desk (chat + voice) needs a server-side /api/gemini* backend.
  // On static-only hosts it is disabled to avoid dead same-origin calls.
  // Enabled in dev (local key) and in prod only when VITE_AI_CHAT_ENABLED=true.
  const aiChatEnabled = import.meta.env.DEV || import.meta.env.VITE_AI_CHAT_ENABLED === 'true'

  // <html dir/lang> is kept in sync centrally in src/i18n.ts (at module load for
  // the first paint, and on every languageChanged event) so it stays correct on
  // a hard refresh before React mounts.

  // Report Core Web Vitals once on mount (CLS, INP, LCP, FCP, TTFB).
  useEffect(() => { reportWebVitals() }, [])

  // Defer App Check / reCAPTCHA until after first paint to avoid render-blocking
  // the recaptcha api.js script (was adding ~200ms to FCP on cold loads).
  useEffect(() => {
    if (typeof requestIdleCallback !== 'undefined') {
      requestIdleCallback(() => initAppCheck())
    } else {
      setTimeout(initAppCheck, 1000)
    }
  }, [])

  // Global BreadcrumbList — injected on every route change so all pages
  // (including /track, 404, etc.) carry navigation context for AI crawlers.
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

  return (
    <LazyMotion features={domMax}>
    <SmoothScroll>
      <div className="flex flex-col min-h-screen bg-navy-850">
        {/* Grain texture — hidden on mobile: fixed mix-blend-overlay forces an extra
            compositor layer on every scroll frame, which tanks paint performance. */}
        <div
          className="fixed inset-0 pointer-events-none z-[100] opacity-[0.03] mix-blend-overlay hidden md:block"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }}
        />
        
        {/* Skip-to-content link for keyboard/screen-reader users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-gold-500 focus:text-black focus:text-sm focus:font-bold focus:outline-none"
        >
          Skip to main content
        </a>

        {!isTouch && <CustomCursor />}

        <ScrollToTop />
        <Navbar />
      <main id="main-content" className="flex-1 pt-32 lg:pt-36">
        <ErrorBoundary>
          {/* AnimatePresence is the outer boundary so route exits animate while
              the new chunk downloads. Each Route wraps its own Suspense so the
              old page stays visible (and exits cleanly) instead of being
              replaced by a global spinner on every navigation. */}
          {/* mode="sync": both exit and enter animate simultaneously.
              PageTransition sets position:absolute on the exiting page so it's
              taken out of flow — the entering page never causes a layout shift. */}
          <AnimatePresence mode="sync">
            <Routes location={location} key={location.pathname}>
              <Route path="/"          element={<Suspense fallback={<PageSpinner />}><Home /></Suspense>} />
              <Route path="/products"  element={<Suspense fallback={<PageSpinner />}><Products /></Suspense>} />
              <Route path="/products/srf"       element={<Suspense fallback={<PageSpinner />}><SRFProduct /></Suspense>} />
              <Route path="/products/:productId" element={<Suspense fallback={<PageSpinner />}><ProductDetail /></Suspense>} />
              <Route path="/services"  element={<Suspense fallback={<PageSpinner />}><Services /></Suspense>} />
              <Route path="/projects"  element={<Suspense fallback={<PageSpinner />}><Projects /></Suspense>} />
              <Route path="/markets"   element={<Suspense fallback={<PageSpinner />}><Markets /></Suspense>} />
              <Route path="/prices"   element={<Suspense fallback={<PageSpinner />}><Prices /></Suspense>} />
              <Route path="/about"     element={<Suspense fallback={<PageSpinner />}><About /></Suspense>} />
              <Route path="/contact"   element={<Suspense fallback={<PageSpinner />}><Contact /></Suspense>} />
              <Route path="/track"     element={<Suspense fallback={<PageSpinner />}><Track /></Suspense>} />
              <Route path="/blog"      element={<Suspense fallback={<PageSpinner />}><Blog /></Suspense>} />
              <Route path="/login"      element={<Suspense fallback={<PageSpinner />}><Login /></Suspense>} />
              <Route path="/admin/rfqs" element={<Suspense fallback={<PageSpinner />}><AdminRFQ /></Suspense>} />
              <Route path="/blog/admin" element={<Suspense fallback={<PageSpinner />}><BlogAdmin /></Suspense>} />
              <Route path="/blog/:slug" element={<Suspense fallback={<PageSpinner />}><BlogPost /></Suspense>} />
              <Route path="/buy-urea-jordan"           element={<Suspense fallback={<PageSpinner />}><UreaJordan /></Suspense>} />
              <Route path="/steel-rebar-supplier-mena" element={<Suspense fallback={<PageSpinner />}><SteelRebarMENA /></Suspense>} />
              <Route path="/dap-fertilizer-supplier"  element={<Suspense fallback={<PageSpinner />}><DAPFertilizerSupplier /></Suspense>} />
              <Route path="/hdpe-supplier-mena"        element={<Suspense fallback={<PageSpinner />}><HDPESupplierMENA /></Suspense>} />
              <Route path="/commodity-broker-jordan"  element={<Suspense fallback={<PageSpinner />}><CommodityBrokerJordan /></Suspense>} />
              <Route path="*"          element={<Suspense fallback={<PageSpinner />}><NotFound /></Suspense>} />
            </Routes>
          </AnimatePresence>
        </ErrorBoundary>
      </main>
      <Footer />
      <WhatsAppButton />
      {aiChatEnabled && (tradeDeskMounted ? (
        <Suspense fallback={null}>
          <TradeDeskWidget defaultOpen />
        </Suspense>
      ) : !tradeDeskDismissed && (
        // Lightweight shell button — visually identical to the real toggle.
        // Mounts TradeDeskWidget (and downloads the 282 KB Gemini chunk) only on first click.
        <div className="fixed bottom-24 right-5 z-50 flex items-center gap-1">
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
      ))}
      <Suspense fallback={null}><CookieBanner /></Suspense>
      <Suspense fallback={null}><PWAInstallPrompt /></Suspense>
    </div>
    </SmoothScroll>
    </LazyMotion>
  )
}
