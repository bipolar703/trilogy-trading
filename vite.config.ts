import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'
import { jsonLdPlugin } from './vite-plugin-jsonld'
import type { Plugin } from 'vite'

function criticalCssPlugin(): Plugin {
  let outDir = 'dist'
  return {
    name: 'critical-css',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    async closeBundle() {
      const { default: Beasties } = await import('beasties')
      const { readFile, writeFile } = await import('node:fs/promises')
      const { resolve } = await import('node:path')

      const beasties = new Beasties({
        path: resolve(process.cwd(), outDir),
        publicPath: '/',
        preload: 'swap',
        fonts: false,
        pruneSource: false,
        logger: { warn: () => {}, info: () => {}, error: console.error },
      })

      const htmlPath = resolve(process.cwd(), outDir, 'index.html')
      const html = await readFile(htmlPath, 'utf8')
      const result = await beasties.process(html)
      await writeFile(htmlPath, result, 'utf8')
      console.log('[critical-css] Inlined critical CSS into dist/index.html')
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    jsonLdPlugin(),
    criticalCssPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      // 'inline' injects SW registration as an inline <script> in the HTML
      // rather than a separate /registerSW.js file — eliminates the render-blocking
      // external script request that Lighthouse flagged at 160ms on mobile.
      injectRegister: 'inline',
      includeAssets: ['favicon.svg', 'robots.txt'],
      manifest: {
        name: 'Trilogy Supplies Commercial Agencies Trading LLC',
        short_name: 'Trilogy Supplies',
        description: 'Trusted B2B Commodity Trading for MENA Markets',
        theme_color: '#050d1a',
        background_color: '#050d1a',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: 'icon-maskable-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Precache only assets under 2 MB to prevent the service worker
        // from ballooning with large binaries.
        maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,

        // Limit precaching to JS bundles, CSS, HTML shell, critical icons,
        // and web fonts. Exclude video, PDF, and other large binary formats
        // that would waste service-worker storage and slow installation.
        globPatterns: ['**/*.{js,css,html,ico,svg,woff2}'],

        // The service worker installs and precaches every globPatterns match
        // immediately on first visit — competing for the same throttled
        // connection as the hero image during the LCP-critical window.
        // PageSpeed Insights (2026-09-02, live homepage, mobile) flagged the
        // firebase chunk as downloaded and 100% unused on that very load: the
        // modulePreload fix above stopped the eager <link> hint, but the SW's
        // precache install doesn't consult modulePreload at all. Firebase is
        // only ever needed from an explicit lazy import at an actual
        // Firestore/Auth call site (see manualChunks comment above) — it
        // gains nothing from being precached ahead of that first real call,
        // so it shouldn't be racing the hero image for bandwidth.
        globIgnores: ['**/firebase*.js'],

        // Opening a datasheet PDF in a new tab is a navigation. Without this
        // the SW's SPA fallback answers it with index.html and the visitor
        // sees the homepage instead of the file. Same for anything under /api/.
        navigateFallbackDenylist: [/^\/datasheets\/.*\.pdf$/i, /^\/api\//],

        runtimeCaching: [
          // Fonts are self-hosted via @fontsource (precached by globPatterns
          // above) — no Google Fonts runtime routes needed.
          // ── Runtime image cache ────────────────────────────────────────
          // Serve images (png, jpg, webp, gif) from cache-first so pages
          // feel instant on repeat visits. Cap at 50 entries and expire
          // after 7 days to avoid stale assets building up indefinitely.
          {
            urlPattern: /\.(?:png|jpg|jpeg|webp|gif|avif)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'images-cache',
              expiration: {
                // 100 entries: hero slides (6) + product shots (6) + blog covers
                // + partner logos + map tiles easily exceed the old limit of 50,
                // causing constant LRU eviction and defeating cache-first on repeat visits.
                maxEntries: 100,
                maxAgeSeconds: 604800, // 7 days
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  optimizeDeps: {
    include: [
      // React core
      'react',
      'react-dom',
      'react-router',
      // Framer Motion — full feature set pre-bundled so domMax is ready instantly
      'framer-motion',
      // Firebase subpaths actually imported by the app
      'firebase/app',
      'firebase/auth',
      'firebase/firestore',
      'firebase/firestore/lite',
      'firebase/storage',
      'firebase/app-check',
      // i18n
      'i18next',
      'react-i18next',
      'i18next-browser-languagedetector',
      // Smooth scroll
      'lenis',
      // Icons
      'lucide-react',
      // Utilities
      'clsx',
      'tailwind-merge',
      'class-variance-authority',
      // Head management
      'react-helmet-async',
      // Analytics
      'web-vitals',
    ],
  },
  server: {
    warmup: {
      clientFiles: [
        './src/main.tsx',
        './src/App.tsx',
        './src/pages/Home.tsx',
        './src/components/Navbar.tsx',
        './src/components/Footer.tsx',
        './src/components/CinematicHero.tsx',
        './src/components/TrilogyHeroVideo.tsx',
        './src/components/SmoothScroll.tsx',
      ],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // ── Vendor groups ──────────────────────────────────────────────
          if (['react', 'react-dom', 'react-router'].some(p => id.includes(`/node_modules/${p}/`)))
            return 'react-vendor'
          // Firebase — now fully deferred (no static imports in critical path),
          // so these chunks won't be fetched until the first Firebase call.
          // Auth and App Check are split out of the firestore-heavy core chunk:
          //   • auth is lazily imported (getAuthInstance) and only used by
          //     /login + /blog/admin, so /track et al. no longer ship it.
          //   • app-check is its own chunk so it can be cached independently.
          if (id.includes('@firebase/auth') || id.includes('firebase/auth'))
            return 'firebase-auth'
          if (id.includes('@firebase/app-check') || id.includes('firebase/app-check'))
            return 'firebase-appcheck'
          // Firestore Lite (public blog reads, newsletter, lead writes) and the
          // full SDK (admin RFQ onSnapshot only) must land in separate chunks,
          // or every public Firestore call downloads both. Keep the `firebase`
          // name prefix: globIgnores and modulePreload below match on it.
          // webchannel-wrapper/bloom-blob is imported by BOTH SDKs, so it falls
          // through to the shared `firebase` core chunk; only webchannel-blob
          // (the realtime transport) belongs with the full SDK.
          if (id.includes('/@firebase/firestore/dist/lite/') || id.includes('/firebase/firestore/lite/'))
            return 'firebase-firestore-lite'
          if (id.includes('/@firebase/firestore/') || id.includes('/firebase/firestore/') || id.includes('/@firebase/webchannel-wrapper/dist/webchannel-blob/'))
            return 'firebase-firestore'
          if (id.includes('/node_modules/firebase/') || id.includes('/node_modules/@firebase/'))
            return 'firebase'
          if (id.includes('/node_modules/i18next') || id.includes('/node_modules/react-i18next'))
            return 'i18n'
          // web-vitals: small (~5 KB) but pollutes index — give it its own chunk
          // so analytics.ts can import it without coupling to the main bundle.
          if (id.includes('/node_modules/web-vitals'))
            return 'web-vitals'
          // lucide-react icons are tree-shaken per-icon by Rollup; grouping them
          // prevents micro-chunks and keeps the icon set in one cacheable file.
          if (id.includes('/node_modules/framer-motion') || id.includes('/node_modules/motion'))
            return 'framer-motion'
          if (id.includes('/node_modules/lucide-react'))
            return 'lucide'
          // Heavy static data — isolate from component code so component updates
          // don't bust the data cache and vice-versa.
          if (id.includes('/src/data/structuredData') || id.includes('/src/hooks/useStructuredData'))
            return 'structured-data'
        },
      },
    },
    chunkSizeWarningLimit: 500,
    modulePreload: {
      // Vite's default resolveDependencies walks every import() reachable from
      // the entry graph — including the ones inside App.tsx's requestIdleCallback
      // prefetch — and injects a <link rel="modulepreload"> for the whole
      // transitive closure into every page's initial HTML. That defeats the
      // manualChunks split above: firebase/firebase-auth/firebase-appcheck are
      // meant to load only on first actual Firebase call (see comment there),
      // but were shipping as eager preloads on every page, including the home
      // page's LCP-critical path. PageSpeed Insights flagged the firebase chunk
      // (111.9 KiB, 77.8 KiB unused) as LCP/FCP-relevant on 2026-09-02 — this is
      // the fix, not a runtime code change, since the loading code was already
      // correctly lazy.
      resolveDependencies: (_filename, deps) =>
        deps.filter((dep) => !dep.includes('firebase')),
    },
  },
})
