import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { hasArabicVersion, localizedPath } from '../src/utils/localePath'

/**
 * Smoke test for every prerendered route that no other spec already visits:
 * page loads, its route chunk resolves, no console errors or uncaught
 * exceptions, and the page's <h1> is visible. Arabic routes also assert
 * <html dir="rtl" lang="ar">.
 *
 * The route list is read from scripts/prerender.ts (ROUTES, plus the /ar
 * mirror it derives via hasArabicVersion), so a route added there gets a
 * smoke test here automatically. Blog post slugs are skipped: prerender only
 * knows them from a live Firestore fetch.
 */

/** Visited directly (page.goto) by another spec — see the file noted. */
const COVERED_ELSEWHERE = new Set([
  '/',                     // home.spec.ts, pages.spec.ts
  '/products',             // products.spec.ts, pages.spec.ts
  '/products/fertilizers', // products.spec.ts, pages.spec.ts
  '/products/metals',      // products.spec.ts, pages.spec.ts
  '/products/energy',      // products.spec.ts, pages.spec.ts
  '/products/srf',         // products.spec.ts, pages.spec.ts
  '/services',             // services.spec.ts, pages.spec.ts
  '/markets',              // markets.spec.ts, pages.spec.ts
  '/about',                // about.spec.ts, pages.spec.ts
  '/contact',              // contact.spec.ts, pages.spec.ts
  '/blog',                 // blog.spec.ts
  '/ar/products/pozzolana', // ar-check.spec.ts
])

function prerenderedRoutes(): string[] {
  const src = readFileSync(new URL('../scripts/prerender.ts', import.meta.url), 'utf8')
  const block = src.match(/const ROUTES = \[([\s\S]*?)\]/)?.[1]
  if (!block) throw new Error('Could not find `const ROUTES = [...]` in scripts/prerender.ts')
  const english = [...block.matchAll(/'([^']+)'/g)].map((m) => m[1])
  return [
    ...english,
    ...english.filter(hasArabicVersion).map((r) => localizedPath(r, 'ar')),
  ]
}

const ROUTES = prerenderedRoutes().filter((r) => !COVERED_ELSEWHERE.has(r))

test('route list parsed from scripts/prerender.ts', () => {
  // Guards the regex: if prerender.ts is restructured this must fail loudly
  // rather than silently smoke-testing nothing.
  expect(ROUTES.length).toBeGreaterThanOrEqual(30)
  expect(ROUTES).toContain('/buy-urea-jordan')
  expect(ROUTES).toContain('/ar')
})

for (const route of ROUTES) {
  test(`smoke: ${route}`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin
    const isThirdParty = (url: string) => !!url && !url.startsWith(origin)

    // Keep the cookie banner out of the way; it is covered in ui-global.spec.ts.
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    // Hermetic: this checks our build, not the internet. GTM/GA get an empty
    // script (no test traffic in production analytics); everything else
    // off-origin (reCAPTCHA/App Check, Firestore) is aborted, so the result
    // can't depend on whether the runner can reach Google.
    await page.route((url) => isThirdParty(url.href), (r) =>
      /^https:\/\/(www\.)?(googletagmanager|google-analytics)\.com\//.test(r.request().url())
        ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' })
        : r.abort(),
    )
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
    page.on('console', (msg) => {
      if (msg.type() !== 'error') return
      // The browser's own log line for a request aborted above. App code that
      // mishandles the failure still surfaces as its own error or a pageerror.
      if (msg.text().startsWith('Failed to load resource') && isThirdParty(msg.location().url)) return
      errors.push(`console.error: ${msg.text()} (${msg.location().url})`)
    })

    const res = await page.goto(route)
    expect(res?.status(), `HTTP status for ${route}`).toBeLessThan(400)

    // The route's lazy chunk has resolved once App's Suspense fallback is gone.
    await expect(page.locator('[data-page-loader]')).toHaveCount(0)
    await expect(page.locator('#main-content h1').first()).toBeVisible()

    if (route === '/ar' || route.startsWith('/ar/')) {
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
      await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
    }

    expect(errors, `errors on ${route}:\n${errors.join('\n')}`).toEqual([])
  })
}
