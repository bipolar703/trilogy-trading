import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Cookie, Shield } from 'lucide-react'

type ConsentState = 'accepted' | 'declined' | null

export default function CookieBanner() {
  const [consent, setConsent] = useState<ConsentState>(null)
  const [showDetails, setShowDetails] = useState(false)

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
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 2 }}
        className="fixed bottom-0 left-0 right-0 z-[60] p-4 md:p-6"
      >
        <div className="max-w-5xl mx-auto rounded-2xl bg-[#05070a]/98 border border-white/[0.08] backdrop-blur-2xl shadow-[0_-20px_60px_rgba(0,0,0,0.5)] p-6 md:p-8">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">

            {/* Icon */}
            <div className="shrink-0 w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center">
              <Cookie size={18} className="text-gold-400" />
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <p className="text-white/80 text-sm font-medium mb-1">
                We use cookies to improve your experience
              </p>
              <p className="text-white/35 text-xs font-light leading-relaxed">
                We use essential cookies for site functionality and analytics cookies to understand how you use our platform.
                {' '}
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="text-gold-500/60 hover:text-gold-400 underline underline-offset-2 transition-colors"
                >
                  {showDetails ? 'Hide details' : 'Learn more'}
                </button>
              </p>

              <AnimatePresence>
                {showDetails && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { icon: Shield, title: 'Essential', desc: 'Required for the site to function. Cannot be disabled.', always: true },
                        { icon: Cookie, title: 'Analytics', desc: 'Help us understand page views and user flows anonymously.', always: false },
                        { icon: Cookie, title: 'Preferences', desc: 'Remember your language and display settings.', always: false },
                      ].map(item => (
                        <div key={item.title} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                          <div className="flex items-center gap-2 mb-1.5">
                            <item.icon size={12} className="text-gold-500/50" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-white/40">{item.title}</span>
                            {item.always && <span className="ml-auto text-[8px] font-black uppercase tracking-widest text-emerald-400/60">Always On</span>}
                          </div>
                          <p className="text-[10px] text-white/25 font-light leading-relaxed">{item.desc}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={decline}
                className="px-5 py-2.5 rounded-xl border border-white/[0.08] text-white/30 text-[10px] font-black uppercase tracking-widest hover:border-white/20 hover:text-white/50 transition-all"
              >
                Decline
              </button>
              <button
                onClick={accept}
                className="px-6 py-2.5 rounded-xl bg-gold-500 text-black text-[10px] font-black uppercase tracking-widest hover:bg-gold-400 transition-colors shadow-[0_0_20px_rgba(212,175,55,0.2)]"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
