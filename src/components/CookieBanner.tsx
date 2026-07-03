import { useState, useEffect } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { Cookie, Shield } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useFooterInView } from '@/hooks/useFooterInView'

type ConsentState = 'accepted' | 'declined' | null

export default function CookieBanner() {
  const { t } = useTranslation()
  const [consent, setConsent] = useState<ConsentState>(null)
  const [showDetails, setShowDetails] = useState(false)
  // Fades out while the footer is in view — otherwise this fixed bottom-0
  // banner permanently covers the footer's links/social icons on every page.
  const footerInView = useFooterInView()

  useEffect(() => {
    const stored = localStorage.getItem('trilogy-cookie-consent') as ConsentState
    if (stored) setConsent(stored)
  }, [])

  const accept = () => {
    localStorage.setItem('trilogy-cookie-consent', 'accepted')
    setConsent('accepted')
  }

  const decline = () => {
    localStorage.setItem('trilogy-cookie-consent', 'declined')
    setConsent('declined')
  }

  if (consent !== null) return null

  return (
    <AnimatePresence>
      <m.div
        initial={{ opacity: 0, y: 100 }}
        animate={footerInView ? { opacity: 0, y: 100 } : { opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: footerInView ? 0 : 2 }}
        style={{ pointerEvents: footerInView ? 'none' : 'auto' }}
        className="fixed bottom-0 left-0 right-0 z-[60] p-4 md:p-6"
      >
        <div className="max-w-5xl mx-auto rounded-2xl bg-navy-850/98 border border-white/[0.08] backdrop-blur-2xl shadow-[0_-20px_60px_rgba(0,0,0,0.5)] p-6 md:p-8">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">

            {/* Icon */}
            <div className="shrink-0 w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center">
              <Cookie size={18} className="text-gold-400" />
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <p className="text-white/80 text-sm font-medium mb-1">
                {t('cookie_banner.heading')}
              </p>
              <p className="text-white/60 text-xs font-light leading-relaxed">
                {t('cookie_banner.description')}
                {' '}
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  aria-expanded={showDetails}
                  className="text-gold-500/60 hover:text-gold-400 underline underline-offset-2 transition-colors"
                >
                  {showDetails ? t('cookie_banner.hide_details') : t('cookie_banner.learn_more')}
                </button>
              </p>

              <AnimatePresence>
                {showDetails && (
                  <m.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { icon: Shield, titleKey: 'cookie_banner.essential', descKey: 'cookie_banner.essential_desc', always: true },
                        { icon: Cookie, titleKey: 'cookie_banner.analytics', descKey: 'cookie_banner.analytics_desc', always: false },
                        { icon: Cookie, titleKey: 'cookie_banner.preferences', descKey: 'cookie_banner.preferences_desc', always: false },
                      ].map(item => (
                        <div key={item.titleKey} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                          <div className="flex items-center gap-2 mb-1.5">
                            <item.icon size={12} className="text-gold-500/50" />
                            <span className="text-xs font-black uppercase tracking-widest text-white/60">{t(item.titleKey)}</span>
                            {item.always && <span className="ml-auto text-xs font-black uppercase tracking-widest text-emerald-400/60">{t('cookie_banner.always_on')}</span>}
                          </div>
                          <p className="text-xs text-white/50 font-light leading-relaxed">{t(item.descKey)}</p>
                        </div>
                      ))}
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={decline}
                className="px-5 py-2.5 rounded-xl border border-white/[0.08] text-white/55 text-xs font-black uppercase tracking-widest hover:border-white/20 hover:text-white/50 transition"
              >
                {t('cookie_banner.decline')}
              </button>
              <button
                onClick={accept}
                className="px-6 py-2.5 rounded-xl bg-gold-500 text-black text-xs font-black uppercase tracking-widest hover:bg-gold-400 transition-colors shadow-[0_0_20px_var(--gold-20)]"
              >
                {t('cookie_banner.accept')}
              </button>
            </div>
          </div>
        </div>
      </m.div>
    </AnimatePresence>
  )
}
