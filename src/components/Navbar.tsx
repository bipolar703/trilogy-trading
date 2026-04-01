import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, ArrowRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { NAV_LINKS } from '@/data/siteData'
import MagneticButton from '@/components/MagneticButton'
import Logo from '@/components/Logo'
import LiveTicker from '@/components/LiveTicker'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const { i18n, t } = useTranslation()
  const isAr = i18n.language === 'ar'
  const toggleLang = () => i18n.changeLanguage(isAr ? 'en' : 'ar')

  // Map siteData href keys to translation keys
  const NAV_KEYS: Record<string, string> = {
    '/':         'nav.home',
    '/products': 'nav.products',
    '/services': 'nav.services',
    '/markets':  'nav.markets',
    '/about':    'nav.about',
    '/contact':  'nav.contact',
    '/track':    'nav.track',
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setOpen(false) }, [pathname])

  return (
    <header className="fixed top-0 inset-x-0 z-[60] pointer-events-none">
      <div className="pointer-events-auto">
        <LiveTicker />
      </div>
      
      <nav
        className={`pointer-events-auto transition-all duration-700 w-full left-0 right-0 ${
          scrolled
            ? 'glass-premium py-2 shadow-2xl saturate-[1.8] border-b border-white/[0.08]'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center shrink-0 pr-4" aria-label="Trilogy Trading Home">
              <Logo height={64} />
            </Link>

            {/* Desktop links + Actions */}
            <div className="hidden md:flex items-center gap-8">
              <ul className="flex items-center gap-1">
                {NAV_LINKS.map((link) => {
                  const isActive = pathname === link.href
                  return (
                    <li key={link.href} className="relative z-10">
                      <Link
                        to={link.href}
                        className={`relative px-4 py-2 block rounded-lg text-sm font-medium transition-colors duration-200 ${
                          isActive
                            ? 'text-gold-400'
                            : 'text-white/70 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {t(NAV_KEYS[link.href] ?? link.href, link.label)}
                        {isActive && (
                          <motion.div
                            layoutId="navbar-indicator"
                            className="absolute inset-0 bg-gold-400/10 rounded-lg -z-10 border border-gold-500/20 shadow-[0_0_15px_rgba(212,175,55,0.1)]"
                            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                          />
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>

              {/* Track Live link — desktop only, beside nav */}
              <Link
                to="/track"
                className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                  pathname === '/track' ? 'text-gold-400' : 'text-white/50 hover:text-white/80'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)] animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">Track</span>
              </Link>

              <div className="flex items-center gap-6 pl-6 border-l border-white/10">
                 {/* Language Toggle */}
                <MagneticButton>
                  <button
                    onClick={toggleLang}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/10 hover:border-gold-500/30 bg-white/[0.03] hover:bg-gold-500/[0.05] transition-all group"
                    aria-label="Toggle language"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest text-white/50 group-hover:text-gold-400 transition-colors">
                      {isAr ? 'EN' : 'AR'}
                    </span>
                  </button>
                </MagneticButton>

                {/* CTA */}
                <MagneticButton>
                  <Link
                    to="/contact"
                    className="btn-primary flex items-center gap-3 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border border-white/10 hover:border-gold-500/30 shadow-none transition-all group"
                  >
                    {t('nav.cta')}
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </MagneticButton>
              </div>
            </div>

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden glass-premium saturate-[1.8] border-t border-white/5 origin-top"
            >
              <ul className="px-4 py-4 space-y-1">
                {NAV_LINKS.map((link) => {
                  const isActive = pathname === link.href
                  return (
                    <li key={link.href}>
                      <Link
                        to={link.href}
                        className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                          isActive
                            ? 'text-gold-400 bg-gold-400/10 border border-gold-500/10'
                            : 'text-white/70 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {t(NAV_KEYS[link.href] ?? link.href, link.label)}
                      </Link>
                    </li>
                  )
                })}
                <li>
                  <button
                    onClick={toggleLang}
                    className="w-full flex items-center justify-center gap-1.5 px-4 py-3 rounded-lg border border-white/10 hover:border-gold-500/30 bg-white/[0.03] hover:bg-gold-500/[0.05] transition-all mt-1"
                    aria-label="Toggle language"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest text-white/50">
                      {isAr ? 'EN' : 'AR'}
                    </span>
                  </button>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="btn-primary block text-center px-4 py-4 rounded-xl mt-4 text-[10px] uppercase font-black tracking-widest border border-white/10 shadow-none"
                  >
                    {t('nav.cta')}
                  </Link>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  )
}
