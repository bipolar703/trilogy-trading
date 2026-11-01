import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'
import { jsonLdPlugin } from './vite-plugin-jsonld.ts'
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
        // Firestore/Auth call site (see build.rolldownOptions codeSplitting) — it
        // gains nothing from being precached ahead of that first real call,
        // so it shouldn't be racing the hero image for bandwidth.
        globIgnores: ['**/firebase*.js'],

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
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  optimizeDeps: {
    include: [
      // React core
      'react',
      'react-dom',
      'react-router-dom',
      // Framer Motion — full feature set pre-bundled so domMax is ready instantly
      'framer-motion',
      // Firebase subpaths actually imported by the app
      'firebase/app',
      'firebase/auth',
      'firebase/firestore',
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
    // Vite 8 bundles with Rolldown: `rollupOptions` is now `rolldownOptions`,
    // and the function form of `output.manualChunks` is deprecated in favour of
    // `output.codeSplitting.groups`, which replaces it here.
    //
    // ORDER MATTERS. Groups are processed in array order (equal priority), and
    // each group also captures every not-yet-claimed module its matches depend
    // on (includeDependenciesRecursively, default true). So:
    //   • eager vendor groups come first, so a shared dependency can never be
    //     claimed by a lazy Firebase chunk that an eager chunk then imports;
    //   • the core `firebase` group comes before auth/app-check, so the shared
    //     @firebase/{util,component,logger,…} modules land in core. When
    //     firebase-auth was listed first (the old manualChunks first-match
    //     order) it claimed them, and core + app-check statically imported
    //     firebase-auth — 45 KB gz of auth on every page's deferred load.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // ── Vendor groups ──────────────────────────────────────────────
            { name: 'react-vendor', test: /[\\/]node_modules[\\/](react|react-dom|react-router-dom)[\\/]/ },
            { name: 'i18n', test: /[\\/]node_modules[\\/](i18next|react-i18next)/ },
            // web-vitals: small (~5 KB) but pollutes index — give it its own chunk
            // so analytics.ts can import it without coupling to the main bundle.
            { name: 'web-vitals', test: /[\\/]node_modules[\\/]web-vitals/ },
            { name: 'framer-motion', test: /[\\/]node_modules[\\/](framer-motion|motion)/ },
            // lucide-react icons are tree-shaken per-icon; grouping them prevents
            // micro-chunks and keeps the icon set in one cacheable file.
            { name: 'lucide', test: /[\\/]node_modules[\\/]lucide-react/ },
            // Heavy static data — isolate from component code so component updates
            // don't bust the data cache and vice-versa.
            { name: 'structured-data', test: /[\\/]src[\\/](data[\\/]structuredData|hooks[\\/]useStructuredData)/ },
            // Firebase — now fully deferred (no static imports in critical path),
            // so these chunks won't be fetched until the first Firebase call.
            // Auth and App Check are split out of the firestore-heavy core chunk:
            //   • auth is lazily imported (getAuthInstance) and only used by
            //     /login + /blog/admin, so /track et al. no longer ship it.
            //   • app-check is its own chunk so it can be cached independently.
            { name: 'firebase', test: /[\\/]node_modules[\\/]@?firebase[\\/](?!auth|app-check)/ },
            { name: 'firebase-auth', test: /firebase[\\/]auth/ },
            { name: 'firebase-appcheck', test: /firebase[\\/]app-check/ },
          ],
        },
      },
    },
    chunkSizeWarningLimit: 500,
    modulePreload: {
      // Vite's default resolveDependencies walks every import() reachable from
      // the entry graph — including the ones inside App.tsx's requestIdleCallback
      // prefetch — and injects a <link rel="modulepreload"> for the whole
      // transitive closure into every page's initial HTML. That defeats the
      // codeSplitting groups above: firebase/firebase-auth/firebase-appcheck are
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
