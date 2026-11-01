/**
 * vite-plugin-jsonld
 *
 * Injects homepage JSON-LD schemas (Organization, LocalBusiness, WebSite,
 * WebPage/speakable) into the static index.html at build time.
 *
 * This makes the most critical structured data visible to:
 *   - AI crawlers (GPTBot, ClaudeBot, PerplexityBot) that do NOT execute JS
 *   - Googlebot during its initial fast-crawl pass (before JS rendering)
 *
 * Usage — add to vite.config.ts plugins array:
 *   import { jsonLdPlugin } from './vite-plugin-jsonld'
 *   plugins: [react(), jsonLdPlugin()]
 */

import type { Plugin } from 'vite'
import {
  organizationSchema,
  localBusinessSchema,
  websiteSchema,
  speakableForHomepage,
} from './src/data/structuredData.ts'

function makeScriptTag(schema: object): string {
  return `<script type="application/ld+json">${JSON.stringify(schema)}</script>`
}

export function jsonLdPlugin(): Plugin {
  return {
    name: 'vite-plugin-jsonld',
    enforce: 'post',
    transformIndexHtml(html: string): string {
      const schemas = [
        organizationSchema,
        localBusinessSchema,
        websiteSchema,
        speakableForHomepage,
      ]
      const tags = schemas.map(makeScriptTag).join('\n  ')
      // Inject just before closing </head>
      return html.replace('</head>', `  ${tags}\n</head>`)
    },
  }
}
