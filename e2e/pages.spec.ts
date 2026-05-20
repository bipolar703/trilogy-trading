import { test, expect } from '@playwright/test'

/**
 * Smoke tests — every route renders without crashing.
 * Uses 'load' (not 'networkidle') because Firebase SDK and analytics
 * keep background connections open indefinitely on SPAs.
 */

const ROUTES = [
  { path: '/',          name: 'Home' },
  { path: '/products',  name: 'Products' },
  { path: '/services',  name: 'Services' },
  { path: '/markets',   name: 'Markets' },
  { path: '/about',     name: 'About' },
  { path: '/contact',   name: 'Contact' },
  { path: '/products/fertilizers', name: 'Fertilizers detail' },
  { path: '/products/metals',      name: 'Metals detail' },
  { path: '/products/construction', name: 'Construction detail' },
  { path: '/products/energy',      name: 'Energy detail' },
  { path: '/products/srf',         name: 'SRF product' },
]

for (const route of ROUTES) {
  test(`${route.name} page loads without errors`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto(route.path)
    await page.waitForLoadState('load')

    // No uncaught JS errors
    expect(errors, `JS errors on ${route.path}: ${errors.join(', ')}`).toHaveLength(0)

    // Page title should reference Trilogy
    const title = await page.title()
    expect(title).toContain('Trilogy')

    // Main content area is present
    await expect(page.locator('#main-content')).toBeVisible()
  })
}

test('unknown route shows 404 page', async ({ page }) => {
  await page.goto('/this-page-does-not-exist-xyz')
  await page.waitForLoadState('load')
  await expect(page.locator('#main-content')).toBeVisible()
})
