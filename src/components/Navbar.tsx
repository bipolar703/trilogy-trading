import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, ArrowRight } from 'lucide-react'
import { m, AnimatePresence, useMotionValueEvent } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { setLanguage } from '@/i18n'
import { scrollY } from '@/lib/scrollMotionValues'
import { NAV_LINKS } from '@/data/siteData'
import MagneticButton from '@/components/MagneticButton'
import Logo from '@/components/Logo'

const LiveTicker = lazy(() => import('@/components/LiveTicker'))

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [tickerMounted, setTickerMounted] = useState(false)
  const { pathname } = useLocation()
  const { i18n, t } = useTranslation()
  const isAr = i18n.language === 'ar'
  // setLanguage awaits the lazy Arabic bundle before switching, so text and the
  // RTL flip happen together — no English-in-RTL flash, and no "stuck" language.
  const toggleLang = () => { void setLanguage(isAr ? 'en' : 'ar') }
  const hamburgerRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)

  const closeMenu = useCallback(() => {
    setOpen(false)
    hamburgerRef.current?.focus()
  }, [])

  const NAV_KEYS: Record<string, string> = {
    '/':          'nav.home',
    '/products':  'nav.products',
    '/services':  'nav.services',
    '/projects':  'nav.projects',
    '/markets':   'nav.markets',
    '/prices':    'nav.prices',
    '/blog':      'nav.blog',
    '/about':     'nav.about',
    '/contact':   'nav.contact',
    '/track':     'nav.track',
  }

  // Derive `scrolled` from the shared scrollY MotionValue (written once per frame
  // by SmoothScroll — Lenis on desktop, native scroll on touch) instead of
  // registering a second window scroll listener. One source of scroll truth.
  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 20)
  })

  useEffect(() => { setOpen(false) }, [pathname])

  // Mount LiveTicker only after the page has fully loaded AND the main thread is idle.
  // The ticker's market-data fetch pulls in Firebase + reCAPTCHA (~515 KB). A fixed 3.5s
  // timer landed that download in the middle of the LCP window on throttled mobile
  // (LCP ~14 s on Slow 4G). Gating on `load` means the download starts only after the
  // hero image has painted, so it never competes for bandwidth with LCP. On fast
  // connections `load` fires in ~1 s, so desktop/wifi users still see prices promptly.
  useEffect(() => {
    let cancelled = false
    let idleId: number | undefined
    const ric = (window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    })
    const mount = () => { if (!cancelled) setTickerMounted(true) }
    const schedule = () => {
      if (ric.requestIdleCallback) idleId = ric.requestIdleCallback(mount, { timeout: 4000 })
      else idleId = window.setTimeout(mount, 2000)
    }
    if (document.readyState === 'complete') schedule()
    else window.addEventListener('load', schedule, { once: true })
    return () => {
      cancelled = true
      window.removeEventListener('load', schedule)
      if (idleId !== undefined) {
        if (ric.cancelIdleCallback) ric.cancelIdleCallback(idleId)
        else window.clearTimeout(idleId)
      }
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { closeMenu(); return }
      if (e.key !== 'Tab') return
      const drawer = drawerRef.current
      if (!drawer) return
      const focusable = Array.from(
        drawer.querySelectorAll<HTMLElement>('a[href], button, [tabindex]:not([tabindex="-1"])')
      ).filter(el => !el.closest('[hidden]'))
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
    return () => document.removeEventListener('keydown', onKey)
  }, [open, closeMenu])

  return (
    <header className="fixed top-0 inset-x-0 z-[60] pointer-events-none">
      {pathname !== '/' && (
        <div className="pointer-events-auto min-h-[40px]">
          {tickerMounted && (
            <Suspense fallback={null}>
              <LiveTicker />
            </Suspense>
          )}
        </div>
      )}

      {/* transition would animate backdrop-filter as it appears, forcing the
          browser to recomposite every frame for 700 ms after crossing 20 px of
          scroll. Scoping to the specific properties that actually change keeps
          the GPU out of it until backdrop-blur is fully settled. */}
      <nav
        className={`pointer-events-auto transition-[background-color,border-color,padding,box-shadow] duration-500 w-full left-0 right-0 ${
          scrolled
            ? 'bg-navy-950/95 backdrop-blur-xl border-b border-white/[0.05] py-2 shadow-2xl'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 xl:h-16">

            {/* Logo */}
            <Link to="/" className="flex items-center shrink-0" aria-label="Trilogy Trading Home">
              <Logo height={72} />
            </Link>

            {/* Thin vertical separator after logo */}
            <div className="hidden xl:block w-px h-5 bg-white/[0.06] mx-2 shrink-0" />

            {/* Desktop links */}
            <div className="hidden xl:flex items-center flex-1 gap-0 min-w-0">
              <ul className="flex items-center">
                {NAV_LINKS.map((link) => {
                  const isActive = pathname === link.href
                  return (
                    <li key={link.href} className="relative">
                      <Link
                        to={link.href}
                        aria-current={isActive ? 'page' : undefined}
                        className={`relative px-1.5 py-2 pb-3 block transition-colors duration-200 ${
                          isAr
                            ? 'text-sm font-bold'
                            : 'text-[11px] font-semibold uppercase tracking-[0.14em]'
                        } ${
                          isActive
                            ? 'text-gold-400'
                            : 'text-white/60 hover:text-white/90'
                        }`}
                      >
                        {t(NAV_KEYS[link.href] ?? link.href, link.label)}
                        {isActive && (
                          <m.div
                            layoutId="navbar-indicator"
                            className="absolute bottom-0 left-0 right-0 h-px bg-gold-400"
                            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                          />
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>

              {/* Track Live link — desktop only */}
              <Link
                to="/track"
                aria-current={pathname === '/track' ? 'page' : undefined}
                className={`relative flex items-center gap-1.5 px-1.5 py-2 pb-3 transition-colors duration-200 shrink-0 ${
                  isAr ? 'text-sm font-bold' : 'text-[11px] font-semibold uppercase tracking-[0.14em]'
                } ${
                  pathname === '/track'
                    ? 'text-gold-400'
                    : 'text-emerald-400/50 hover:text-emerald-400/80'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span>{t(NAV_KEYS['/track'] ?? '/track', 'Track')}</span>
                {pathname === '/track' && (
                  <m.div
                    layoutId="track-indicator"
                    className="absolute bottom-0 left-0 right-0 h-px bg-gold-400"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
              </Link>
            </div>

            {/* Right-side actions */}
            <div className="hidden xl:flex items-center gap-1.5 pl-3 border-l border-white/[0.06] rtl:pl-0 rtl:pr-3 rtl:border-l-0 rtl:border-r rtl:border-r-white/[0.06] shrink-0">
              {/* Language Toggle */}
              <MagneticButton>
                <button
                  onClick={toggleLang}
                  className="text-[11px] font-semibold tracking-[0.14em] uppercase border border-white/25 px-2 py-1.5 rounded-lg text-white/75 bg-white/[0.05] hover:text-white hover:border-gold-400/60 hover:bg-white/[0.08] transition min-h-[44px] flex items-center"
                  aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
                >
                  {isAr ? 'EN' : 'AR'}
                </button>
              </MagneticButton>

              {/* CTA */}
              <MagneticButton>
                <Link
                  to="/contact"
                  className="group relative flex items-center gap-2 text-black text-[11px] font-bold uppercase tracking-[0.14em] px-3.5 py-2.5 rounded-full overflow-hidden transition duration-500 hover:scale-[1.05] active:scale-[0.97] rtl:flex-row-reverse"
                  style={{
                    background: 'var(--gradient-gold-btn)',
                    boxShadow: '0 0 0 1px var(--gold-20), 0 4px 20px rgba(201,168,76,0.4), inset 0 1px 0 rgba(255,255,255,0.25)',
                  }}
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  {t('nav.cta')}
                  <ArrowRight size={12} aria-hidden="true" className="shrink-0 rtl-flip transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>
              </MagneticButton>
            </div>

            {/* Mobile hamburger */}
            <button
              ref={hamburgerRef}
              className="xl:hidden p-2 rounded-lg text-white/50 hover:text-white/90 hover:bg-white/[0.04] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/60 min-h-[44px] min-w-[44px] flex items-center justify-center"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {open && (
            <m.div
              id="mobile-menu"
              ref={drawerRef}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              // Solid bg — drawer is 98 % opaque so backdrop-blur blurs 2 % of
              // the content behind it. The visual effect is invisible but the
              // GPU layer it creates is real. Use opaque navy instead.
              className="xl:hidden bg-navy-950 border-t border-white/[0.05]"
            >
              <ul className="px-4 py-5 space-y-0.5">
                {NAV_LINKS.map((link) => {
                  const isActive = pathname === link.href
                  return (
                    <li key={link.href}>
                      <Link
                        to={link.href}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex items-center justify-between min-h-[44px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/60 rounded-lg px-2 ${
                          isAr ? 'text-sm font-bold' : 'text-xs font-black uppercase tracking-[0.3em]'
                        } ${
                          isActive
                            ? 'text-gold-400'
                            : 'text-white/60 hover:text-white/90'
                        }`}
                      >
                        {t(NAV_KEYS[link.href] ?? link.href, link.label)}
                        {isActive && <span className="w-1 h-1 rounded-full bg-gold-400 shrink-0" />}
                      </Link>
                    </li>
                  )
                })}

                {/* Track Live — mobile */}
                <li>
                  <Link
                    to="/track"
                    aria-current={pathname === '/track' ? 'page' : undefined}
                    className={`flex items-center justify-between gap-2 min-h-[44px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/60 rounded-lg px-2 ${
                      isAr ? 'text-sm font-bold' : 'text-xs font-black uppercase tracking-[0.3em]'
                    } ${
                      pathname === '/track'
                        ? 'text-gold-400'
                        : 'text-emerald-400/50 hover:text-emerald-400/80'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                      {t(NAV_KEYS['/track'] ?? '/track', 'Track')}
                    </span>
                    {pathname === '/track' && <span className="w-1 h-1 rounded-full bg-gold-400 shrink-0" />}
                  </Link>
                </li>

                <li className="pt-4 border-t border-white/[0.05]">
                  <button
                    onClick={toggleLang}
                    className="w-full min-h-[44px] text-xs font-black tracking-[0.3em] uppercase border border-white/25 px-4 py-3 rounded-lg text-white/75 bg-white/[0.05] hover:text-white hover:border-gold-400/60 hover:bg-white/[0.08] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/60"
                    aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
                  >
                    {isAr ? 'EN' : 'AR'}
                  </button>
                </li>

                <li className="pt-2">
                  <Link
                    to="/contact"
                    className="group relative flex items-center justify-center gap-2 min-h-[44px] text-black text-xs font-black uppercase tracking-[0.3em] px-4 py-3.5 rounded-full overflow-hidden transition duration-500 active:scale-[0.97] w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/60 rtl:flex-row-reverse"
                    style={{
                      background: 'var(--gradient-gold-btn)',
                      boxShadow: '0 0 0 1px var(--gold-20), 0 4px 20px rgba(201,168,76,0.4), inset 0 1px 0 rgba(255,255,255,0.25)',
                    }}
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    {t('nav.cta')}
                    <ArrowRight size={12} aria-hidden="true" className="shrink-0 rtl-flip transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Link>
                </li>
              </ul>
            </m.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  )
}
