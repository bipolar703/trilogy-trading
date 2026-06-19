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
  })

// Load Arabic only on demand — saves 67.9 KB from the initial parse budget
// for the majority of English-speaking visitors.
function loadArabic() {
  if (!i18n.hasResourceBundle('ar', 'translation')) {
    import('./i18n/ar.json').then((mod) => {
      i18n.addResourceBundle('ar', 'translation', mod.default, true, true)
    })
  }
}

if (i18n.language?.startsWith('ar')) loadArabic()
i18n.on('languageChanged', (lng) => { if (lng?.startsWith('ar')) loadArabic() })

export async function setLanguage(lang: string): Promise<void> {
  if (lang.startsWith('ar') && !i18n.hasResourceBundle('ar', 'translation')) {
    const mod = await import('./i18n/ar.json')
    i18n.addResourceBundle('ar', 'translation', mod.default, true, true)
  }
  await i18n.changeLanguage(lang)
}

export default i18n
