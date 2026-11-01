import { onCLS, onINP, onLCP, onFCP, onTTFB } from 'web-vitals'

export const EVENTS = {
  FORM_SUBMIT:         'form_submit',
  AI_CHAT_INTERACTION: 'ai_chat_interaction',
  SHIPMENT_LOOKUP:     'shipment_lookup',
  CONTACT_CLICK:       'contact_click',
} as const

declare global {
  interface Window { dataLayer: unknown[] }
}

const GA4_ID = 'G-9HQBEK4PQ9'

// gtag.js only reads `arguments` objects (not arrays), hence a parameterless
// function expression typed as variadic.
const gtag: (...args: unknown[]) => void = function () {
  window.dataLayer = window.dataLayer || []
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments)
}

// No Firebase Analytics import here: firebase/analytics pulls the 158 KB
// firebase chunk, whose auth-iframe and reCAPTCHA side effects block LCP.
//
// GTM (GTM-PPZC7VLS) only loads the Google tag; it has no custom-event
// triggers, so a GTM-style `{ event }` push never reached GA4. A gtag event
// command does, but only with an explicit send_to (verified on the live site).
export function trackEvent(
  name: string,
  params?: Record<string, string | number | boolean>,
): void {
  gtag('event', name, { ...params, send_to: GA4_ID })
}

// ponytail: GA4 gets message + page only, no stack traces or alerting. Move to
// Sentry if errors need real triage.
const MAX_ERRORS_PER_PAGE = 10 // a render loop must not flood GA4
let errorsSent = 0

/** Report an error to GA4 as its recommended `exception` event. */
export function trackError(error: unknown, fatal: boolean): void {
  if (errorsSent >= MAX_ERRORS_PER_PAGE) return
  errorsSent++
  const message = error instanceof Error ? error.message : String(error)
  trackEvent('exception', {
    description: message.slice(0, 100), // GA4 caps parameter values at 100 chars
    fatal,
    page_path: window.location.pathname,
  })
}

/**
 * Catch what ErrorBoundary never sees: errors in event handlers, timers and
 * async code, and rejected promises nobody handled.
 */
export function reportErrors(): void {
  window.addEventListener('error', (e) => trackError(e.error ?? e.message, false))
  window.addEventListener('unhandledrejection', (e) => trackError(e.reason, false))
}

/**
 * Register Core Web Vital reporters (CLS, INP, LCP, FCP, TTFB).
 * Each metric fires once per page load and is forwarded to GA4.
 * Call this once from a mount-only useEffect in App.tsx.
 */
export function reportWebVitals(): void {
  const report = ({ name, value, id }: { name: string; value: number; id: string }) => {
    trackEvent('web_vitals', {
      metric_name:  name,
      metric_value: Math.round(name === 'CLS' ? value * 1000 : value),
      metric_id:    id,
    })
  }

  onCLS(report)
  onINP(report)
  onLCP(report)
  onFCP(report)
  onTTFB(report)
}
