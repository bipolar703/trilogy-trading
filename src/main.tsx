if (import.meta.env.DEV) {
  import("react-grab");
  // Unregister any stale PWA service workers left over from production builds —
  // they intercept dev-server requests and serve cached files instead of live code.
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(regs => {
      regs.forEach(r => r.unregister())
    })
  }
}

import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { TouchDeviceProvider } from '@/contexts/TouchDeviceContext'
import App from './App'
import './styles/globals.css'
// Defer i18n initialization: load the 58 kB i18n chunk after React boots so it
// never blocks the first paint. react-i18next re-renders automatically when
// translations become available; fallbackLng:'en' prevents blank text meanwhile.
import('./i18n')

// Developer easter egg
console.log(
  '%cTrilogy Trading LLC%c\nAmman · Jordan · Est. 2009\nB2B Commodity Trade · MENA & Global\n\nhttps://trilogytrading.com',
  'color:#d4af37;font-size:18px;font-weight:900;letter-spacing:0.1em;',
  'color:#ffffff80;font-size:11px;font-weight:400;',
)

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
