import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'
import { jsonLdPlugin } from './vite-plugin-jsonld'

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    jsonLdPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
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

        runtimeCaching: [
          // ── Google Fonts CSS (stylesheet requests) ─────────────────────
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              // Keep font stylesheets for a full year; they rarely change.
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // ── Google Fonts binary files (woff2, etc.) ────────────────────
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              // Binary font assets are immutable; cache for a year.
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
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
  build: {
    rollupOptions: {
      // remotion and @remotion/player are offline-only rendering tools used
      // exclusively in TrilogyHeroComposition.tsx (a Remotion composition,
      // not a browser component). They are devDependencies and must never
      // appear in the production bundle. Marking them external here acts as
      // a hard build-time guardrail: if any accidental runtime import is
      // introduced, Vite will emit a warning instead of silently bundling ~7 MB.
      external: ['remotion', '@remotion/player'],
      output: {
        manualChunks: {
          'react-vendor':    ['react', 'react-dom', 'react-router-dom'],
          'framer':          ['framer-motion'],
          // Group all firebase sub-packages together so none leak into index
          'firebase':        [
            'firebase/app',
            'firebase/auth',
            'firebase/firestore',
            'firebase/functions',
            'firebase/analytics',
            'firebase/app-check',
          ],
          'gemini':          ['@google/genai'],
          'emailjs':         ['@emailjs/browser'],
          'i18n':            ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
        },
      },
    },
    chunkSizeWarningLimit: 500,
  },
})
