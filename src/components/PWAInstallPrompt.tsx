import { useState, useEffect } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { Download, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useFooterInView } from '@/hooks/useFooterInView'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function PWAInstallPrompt() {
  const { t } = useTranslation()
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  // Fades out while the footer is in view — otherwise this fixed bottom-24
  // card permanently covers the footer's content on every page.
  const footerInView = useFooterInView()

  useEffect(() => {
    const stored = localStorage.getItem('pwa-prompt-dismissed')
    if (stored) return

    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      // Show prompt after 30 seconds on site
      setTimeout(() => setVisible(true), 30000)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') setVisible(false)
    setDeferredPrompt(null)
  }

  const handleDismiss = () => {
    setVisible(false)
    setDismissed(true)
    localStorage.setItem('pwa-prompt-dismissed', '1')
  }

  if (dismissed || !visible) return null

  return (
    <AnimatePresence>
      <m.div
        initial={{ opacity: 0, y: 80 }}
        animate={footerInView ? { opacity: 0, y: 80 } : { opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 80 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        style={{ pointerEvents: footerInView ? 'none' : 'auto' }}
        className="fixed bottom-24 left-4 right-4 sm:left-auto sm:right-6 sm:w-80 z-40 rounded-2xl bg-navy-850/95 border border-gold-500/20 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] p-5"
      >
        <button onClick={handleDismiss} className="absolute top-3 right-3 text-white/55 hover:text-white transition-colors">
          <X size={16} />
        </button>
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center shrink-0">
            <Download size={18} className="text-gold-400" />
          </div>
          <div>
            <p className="text-white font-bold text-sm mb-1">{t('pwa.heading')}</p>
            <p className="text-white/55 text-xs font-light leading-relaxed mb-4">
              {t('pwa.description')}
            </p>
            <button
              onClick={handleInstall}
              className="px-4 py-2 rounded-lg bg-gold-500 text-black text-xs font-black uppercase tracking-widest hover:bg-gold-400 transition-colors"
            >
              {t('pwa.install')}
            </button>
          </div>
        </div>
      </m.div>
    </AnimatePresence>
  )
}
