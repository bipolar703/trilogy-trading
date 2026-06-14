/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FORMSPREE_ID: string
  readonly VITE_GEMINI_API_KEY: string
  readonly VITE_EMAILJS_PUBLIC_KEY: string
  readonly VITE_EMAILJS_SERVICE_ID: string
  readonly VITE_EMAILJS_TEMPLATE_ID: string
  // Set to 'true' to enable the AI Trade Desk chat/voice widget in production
  // builds. Requires a working /api/gemini* backend (Firebase Functions or
  // Vercel). Left unset on static-only hosts (e.g. Hostinger) so the widget
  // never makes dead same-origin /api calls.
  readonly VITE_AI_CHAT_ENABLED: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
