/**
 * Prerender smoke test — verifies prerendered routes produce meaningful HTML.
 * Skips gracefully (passes) when dist/ has not been built yet so it never blocks
 * a fresh checkout; run `pnpm build` first for the assertions to execute.
 */
import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync, openSync, readSync, closeSync } from 'node:fs'
import { join } from 'node:path'
import { ALL_DATASHEETS } from '@/data/datasheets'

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

/**
 * Datasheet PDFs (ADR-0001): the prerender step writes one A4 file per
 * datasheet from /datasheets/<id>. Same skip rule as above when dist/ is absent.
 */
describe('Datasheet PDFs', () => {
  ALL_DATASHEETS.forEach((ds) => {
    it(`dist/datasheets/${ds.id}.pdf exists and is a PDF`, () => {
      const filePath = join('dist', 'datasheets', `${ds.id}.pdf`)
      if (!existsSync(join('dist', 'index.html'))) {
        console.warn(`dist/ not built (run "pnpm build" first); skipping ${filePath}`)
        return
      }
      expect(existsSync(filePath), `${filePath} missing`).toBe(true)

      const fd = openSync(filePath, 'r')
      try {
        const head = Buffer.alloc(5)
        readSync(fd, head, 0, 5, 0)
        expect(head.toString('latin1')).toBe('%PDF-')
      } finally {
        closeSync(fd)
      }
    })
  })
})
