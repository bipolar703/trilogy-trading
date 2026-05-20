import { getAnalytics, logEvent } from 'firebase/analytics'
import type { Analytics } from 'firebase/analytics'
import { getApps, getApp } from 'firebase/app'
import { onCLS, onINP, onLCP, onFCP, onTTFB } from 'web-vitals'

export const EVENTS = {
  FORM_SUBMIT:         'form_submit',
  AI_CHAT_INTERACTION: 'ai_chat_interaction',
  SHIPMENT_LOOKUP:     'shipment_lookup',
  CONTACT_CLICK:       'contact_click',
} as const

let analyticsInstance: Analytics | null = null

function getAnalyticsInstance(): Analytics | null {
  if (analyticsInstance) return analyticsInstance
  try {
    const app = getApps().length > 0 ? getApp() : null
    if (!app) return null
    analyticsInstance = getAnalytics(app)
    return analyticsInstance
  } catch {
    return null
  }
}

declare global {
  interface Window { dataLayer: Record<string, unknown>[] }
}

export function trackEvent(
  name: string,
  params?: Record<string, string | number | boolean>,
): void {
  // Firebase Analytics
  const instance = getAnalyticsInstance()
  if (instance) logEvent(instance, name, params)

  // GTM dataLayer
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event: name, ...params })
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
