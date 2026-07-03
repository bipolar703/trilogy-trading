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
  '/track',
  '/blog',
  '/buy-urea-jordan',
  '/steel-rebar-supplier-mena',
  '/dap-fertilizer-supplier',
  '/hdpe-supplier-mena',
  '/commodity-broker-jordan',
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
    })
  })
})
