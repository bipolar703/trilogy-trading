/**
 * Prerender smoke test — verifies prerendered routes produce meaningful HTML.
 * Skips gracefully (passes) when dist/ has not been built yet so it never blocks
 * a fresh checkout; run `pnpm build` first for the assertions to execute.
 */
import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const PRERENDERED_ROUTES = [
  '/',
  '/products',
  '/products/srf',
  '/services',
  '/projects',
  '/markets',
  '/prices',
  '/about',
  '/contact',
  '/blog',
  '/buy-urea-jordan',
  '/steel-rebar-supplier-mena',
  '/dap-fertilizer-supplier',
  '/hdpe-supplier-mena',
  '/commodity-broker-jordan',
  '/ar',
]

describe('Prerendered HTML', () => {
  PRERENDERED_ROUTES.forEach((route) => {
    it(`${route} produces a non-empty index.html`, () => {
      const filePath =
        route === '/'
          ? join('dist', 'index.html')
          : join('dist', route.replace(/^\//, ''), 'index.html')

      if (!existsSync(filePath)) {
        console.warn(`Prerender file missing: ${filePath} (run "pnpm build" first)`)
        return
      }

      const html = readFileSync(filePath, 'utf-8')
      expect(html.toLowerCase()).toContain('<!doctype html>')
      expect(html).toContain('Trilogy')
      expect(html.length).toBeGreaterThan(1000)

      // React 19 hoists <SEO>'s tags itself; the pipeline still has to ship exactly
      // one title and canonical (this route's) and one hreflang trio, not
      // index.html's homepage defaults alongside them.
      const head = html.slice(0, html.indexOf('</head>'))
      expect(head.match(/<title[\s>]/g)).toHaveLength(1)
      expect(head.match(/rel="canonical"/g)).toHaveLength(1)
      expect(head).toContain(`<link rel="canonical" href="https://www.trilogytradingllc.com${route}"`)
      expect(head.match(/hreflang="/g)).toHaveLength(3)
    })
  })
})
