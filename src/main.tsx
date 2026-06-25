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

// Self-hosted fonts — eliminates Google Fonts preconnect round-trips (~200ms cold)
// Barlow Condensed (display headings): weights 700/800/900
import '@fontsource/barlow-condensed/700.css'
import '@fontsource/barlow-condensed/800.css'
import '@fontsource/barlow-condensed/900.css'
// Figtree (body): variable, covers 300–700
import '@fontsource-variable/figtree/wght.css'
// JetBrains Mono (data/prices): variable, covers 400–600
import '@fontsource-variable/jetbrains-mono/wght.css'
// Bodoni Moda (serif italic accents): upright 400 + italic 400/700
import '@fontsource/bodoni-moda/400.css'
import '@fontsource/bodoni-moda/400-italic.css'
import '@fontsource/bodoni-moda/700-italic.css'
// Noto Sans Arabic (RTL/Arabic text): weights 400/700
import '@fontsource/noto-sans-arabic/400.css'
import '@fontsource/noto-sans-arabic/700.css'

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
ReactDOM.createRoot(rootEl).render(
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
