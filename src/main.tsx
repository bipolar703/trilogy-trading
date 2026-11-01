// Disable browser scroll restoration — Lenis manages scroll position internally.
// Without this, the browser restores the previous scroll offset on hard refresh
// before Lenis initialises (it loads async), and Lenis inherits that stale offset
// as its starting position. Users then see the page scrolled mid-way on refresh
// and can't get back to the top without a manual scroll.
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual'
}

if (import.meta.env.DEV) {
  // Unregister any stale PWA service workers left over from production builds —
  // they intercept dev-server requests and serve cached files instead of live code.
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(regs => {
      regs.forEach(r => r.unregister())
    })
  }
}

// Self-hosted fonts — all weights consolidated in fonts.css
import './styles/fonts.css'

import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { TouchDeviceProvider } from '@/contexts/TouchDeviceContext'
import App from './App'
import './styles/globals.css'
import './i18n' // i18n initialization

if (import.meta.env.DEV) {
  console.log(
    '%cTrilogy Trading LLC%c\nAmman · Jordan · Est. 2014\nB2B Commodity Broker · MENA & Global\n\nhttps://trilogytrading.com',
    'color:#d4af37;font-size:18px;font-weight:900;letter-spacing:0.1em;',
    'color:#ffffff80;font-size:11px;font-weight:400;',
  )
}

const rootEl = document.getElementById('root')
if (!rootEl) throw new Error('[Trilogy] Root element #root not found in DOM')

const app = (
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <TouchDeviceProvider>
          <App />
        </TouchDeviceProvider>
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
)

// React 19 hoists <SEO>'s head tags itself, but on these lazy routes it does not
// take over the copies baked into a prerendered page: it adds its own beside them,
// and after a client-side navigation the prerendered ones stay behind (two
// canonicals, one for the page the visitor left). React 18's Helmet replaced them.
// The <meta>/<link> copies go before the first render, so React's are the only
// ones. The <title> goes only once React has put its own first, so the tab title
// never blanks while the route chunk loads. If React adopts that <title> instead,
// it stays first until React itself removes it on navigation, and the remove()
// below is then a no-op.
document.head.querySelectorAll('meta[data-rh], link[data-rh]').forEach((el) => el.remove())
const prerenderedTitle = document.querySelector('head > title')
if (prerenderedTitle) {
  new MutationObserver((_, observer) => {
    if (document.querySelector('head > title') === prerenderedTitle) return
    prerenderedTitle.remove()
    observer.disconnect()
  }).observe(document.head, { childList: true })
}

// Home's route-level sections are React.lazy() + Suspense, so the client's
// first render always shows fallbacks that don't match the prerendered
// snapshot's resolved content — hydrateRoot reliably fails on that and falls
// back to a full re-render anyway, paying the failed-hydration-attempt cost
// on top. createRoot skips straight to the same outcome without the tax.
ReactDOM.createRoot(rootEl).render(app)
