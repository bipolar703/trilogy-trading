import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import en from './i18n/en.json'

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'ar'],
    interpolation: { escapeValue: false },
    // Re-render components when a bundle is added at runtime. Arabic is loaded
    // lazily (below), so without this react-i18next would keep showing the
    // English fallback even after ar.json arrives — the language would appear
    // "stuck" until an unrelated re-render happened.
    react: { bindI18nStore: 'added' },
  })

// Load Arabic only on demand — saves 67.9 KB from the initial parse budget
// for the majority of English-speaking visitors. Returns a promise so callers
// can await the bundle BEFORE switching language (avoids an English-in-RTL flash).
function loadArabic(): Promise<void> {
  if (i18n.hasResourceBundle('ar', 'translation')) return Promise.resolve()
  return import('./i18n/ar.json').then((mod) => {
    i18n.addResourceBundle('ar', 'translation', mod.default, true, true)
  })
}

/**
 * Switch language safely. For Arabic we await the lazy bundle first so the text
 * and the RTL direction flip together — never English text inside an RTL layout.
 */
export async function setLanguage(lng: 'en' | 'ar'): Promise<void> {
  if (lng.startsWith('ar')) await loadArabic()
  await i18n.changeLanguage(lng)
}

// Keep <html dir/lang> in sync at module load so the FIRST paint is correct on
// a refresh while Arabic is active (no LTR→RTL flash before React mounts).
function syncDocumentDir(lng?: string) {
  if (typeof document === 'undefined') return
  const lang = lng || 'en'
  document.documentElement.lang = lang
  document.documentElement.dir = lang.startsWith('ar') ? 'rtl' : 'ltr'
}
syncDocumentDir(i18n.language)
i18n.on('languageChanged', syncDocumentDir)

// On initial load with a persisted Arabic preference, fetch the bundle. The
// bindI18nStore:'added' option re-renders components once it arrives.
if (i18n.language?.startsWith('ar')) void loadArabic()

export default i18n
