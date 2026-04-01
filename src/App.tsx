import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect, lazy, Suspense } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import CustomCursor from '@/components/CustomCursor'
import SmoothScroll from '@/components/SmoothScroll'
import WhatsAppButton from '@/components/WhatsAppButton'
import CookieBanner from '@/components/CookieBanner'
import PWAInstallPrompt from '@/components/PWAInstallPrompt'
import ScrollToTop from '@/components/ScrollToTop'
import ErrorBoundary from '@/components/ErrorBoundary'

const Home     = lazy(() => import('./pages/Home'))
const Products = lazy(() => import('./pages/Products'))
const Services = lazy(() => import('./pages/Services'))
const Markets  = lazy(() => import('./pages/Markets'))
const About    = lazy(() => import('./pages/About'))
const Contact  = lazy(() => import('./pages/Contact'))
const Track    = lazy(() => import('./pages/Track'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const NotFound = lazy(() => import('./pages/NotFound'))

export default function App() {
  const { i18n } = useTranslation()
  const location = useLocation()

  useEffect(() => {
    document.documentElement.lang = i18n.language
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr'
  }, [i18n.language])

  return (
    <SmoothScroll>
      <div className="flex flex-col min-h-screen bg-[#05070a]">
        {/* 🧾 Design Spells: Global Grain Texture Overlay */}
        <div className="fixed inset-0 pointer-events-none z-[100] opacity-[0.03] mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
        
        {/* Skip-to-content link for keyboard/screen-reader users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-gold-500 focus:text-black focus:text-sm focus:font-bold focus:outline-none"
        >
          Skip to main content
        </a>

        <CustomCursor />

        <ScrollToTop />
        <Navbar />
      <main id="main-content" className="flex-1 pt-32 lg:pt-36">
        <ErrorBoundary>
          <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#050d1a]">
              <div className="w-8 h-8 border-2 border-gold-500/20 border-t-gold-500 rounded-full animate-spin" />
            </div>
          }>
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route path="/"          element={<Home />} />
                <Route path="/products"  element={<Products />} />
                <Route path="/products/:productId" element={<ProductDetail />} />
                <Route path="/services"  element={<Services />} />
                <Route path="/markets"   element={<Markets />} />
                <Route path="/about"     element={<About />} />
                <Route path="/contact"   element={<Contact />} />
                <Route path="/track"     element={<Track />} />
                <Route path="*"          element={<NotFound />} />
              </Routes>
            </AnimatePresence>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <WhatsAppButton />
      <CookieBanner />
      <PWAInstallPrompt />
    </div>
    </SmoothScroll>
  )
}
