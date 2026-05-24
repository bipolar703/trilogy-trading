import { onCLS, onINP, onLCP, onFCP, onTTFB } from 'web-vitals'

export const EVENTS = {
  FORM_SUBMIT:         'form_submit',
  AI_CHAT_INTERACTION: 'ai_chat_interaction',
  SHIPMENT_LOOKUP:     'shipment_lookup',
  CONTACT_CLICK:       'contact_click',
} as const

declare global {
  interface Window { dataLayer: Record<string, unknown>[] }
}

// Fire-and-forget: lazy-loads firebase/analytics only after the event is triggered,
// keeping the 535 KB Firebase chunk off the critical path entirely.
async function fireFirebaseEvent(name: string, params?: Record<string, string | number | boolean>) {
  try {
    const [{ getApps, getApp }, { getAnalytics, logEvent }] = await Promise.all([
      import('firebase/app'),
      import('firebase/analytics'),
    ])
    const app = getApps().length > 0 ? getApp() : null
    if (!app) return
    logEvent(getAnalytics(app), name, params)
  } catch {
    // analytics failures are non-fatal
  }
}

export function trackEvent(
  name: string,
  params?: Record<string, string | number | boolean>,
): void {
  // GTM dataLayer (sync — no Firebase dependency)
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event: name, ...params })

  // Firebase Analytics — deferred, never blocks render
  void fireFirebaseEvent(name, params)
}

/**
 * Register Core Web Vital reporters (CLS, INP, LCP, FCP, TTFB).
 * Each metric fires once per page load and is forwarded to Firebase Analytics.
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
