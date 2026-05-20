/**
 * useStructuredData — injects JSON-LD <script> tags into <head> on a per-route basis.
 *
 * Usage in a page component:
 *   import { useStructuredData } from '@/hooks/useStructuredData'
 *   useStructuredData('/products/fertilizers')
 *
 * The hook cleans up injected tags when the component unmounts (i.e., on route change),
 * ensuring only the current page's schemas are ever present in the DOM.
 *
 * LIMITATION: Because this is a React SPA, schemas are injected after the initial
 * HTML is served. AI crawlers (GPTBot, ClaudeBot, PerplexityBot) do NOT execute
 * JavaScript and will not see these tags. The recommended fix is to either:
 *   (a) Embed the homepage schema statically in index.html (see vite-plugin-jsonld.ts), or
 *   (b) Move to SSR/SSG so every page ships schema in the server response.
 */

import { useEffect } from 'react'
import { pageSchemas, toJsonLd } from '@/data/structuredData'

const SCHEMA_ATTR = 'data-structured-data'

export function useStructuredData(route: string): void {
  useEffect(() => {
    const schemas = pageSchemas[route]
    if (!schemas || schemas.length === 0) return

    const tags: HTMLScriptElement[] = schemas.map((schema) => {
      const script = document.createElement('script')
      script.type = 'application/ld+json'
      script.setAttribute(SCHEMA_ATTR, route)
      script.textContent = toJsonLd(schema)
      document.head.appendChild(script)
      return script
    })

    return () => {
      tags.forEach((tag) => {
        if (document.head.contains(tag)) {
          document.head.removeChild(tag)
        }
      })
    }
  }, [route])
}
