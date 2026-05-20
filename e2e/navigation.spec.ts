import { test, expect } from '@playwright/test'

test.describe('Navbar navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('load')
  })

  test('navbar is visible on home page', async ({ page }) => {
    await expect(page.locator('nav').first()).toBeVisible()
  })

  test('clicking Products nav link goes to /products', async ({ page }) => {
    await page.getByRole('link', { name: /products/i }).first().click()
    await page.waitForLoadState('load')
    expect(page.url()).toContain('/products')
  })

  test('clicking Services nav link goes to /services', async ({ page }) => {
    await page.getByRole('link', { name: /services/i }).first().click()
    await page.waitForLoadState('load')
    expect(page.url()).toContain('/services')
  })

  test('clicking About nav link goes to /about', async ({ page }) => {
    await page.getByRole('link', { name: /about/i }).first().click()
    await page.waitForLoadState('load')
    expect(page.url()).toContain('/about')
  })

  test('clicking Contact / Get a Quote CTA goes to /contact', async ({ page }) => {
    await page.getByRole('link', { name: /contact|quote|rfq/i }).first().click()
    await page.waitForLoadState('load')
    expect(page.url()).toContain('/contact')
  })

  test('clicking Markets nav link goes to /markets', async ({ page }) => {
    await page.getByRole('link', { name: /markets/i }).first().click()
    await page.waitForLoadState('load')
    expect(page.url()).toContain('/markets')
  })

  test('clicking Blog nav link goes to /blog', async ({ page }) => {
    await page.getByRole('link', { name: /blog/i }).first().click()
    await page.waitForLoadState('load')
    expect(page.url()).toContain('/blog')
  })

  test('clicking Track nav link goes to /track', async ({ page }) => {
    await page.getByRole('link', { name: /track/i }).first().click()
    await page.waitForLoadState('load')
    expect(page.url()).toContain('/track')
  })
})

test.describe('Footer navigation', () => {
  test('footer is visible on home page', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('load')
    await expect(page.locator('footer')).toBeVisible()
  })

  test('footer contains Trilogy brand text', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('load')
    const footer = page.locator('footer')
    await expect(footer).toContainText('Trilogy')
  })

  test('footer contains compliance badges (SGS, ISO)', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('load')
    const footer = page.locator('footer')
    await expect(footer).toContainText('SGS')
    await expect(footer).toContainText('ISO')
  })
})

test.describe('Browser history', () => {
  test('back button returns to previous page', async ({ page }) => {
    await page.goto('/about')
    await page.waitForLoadState('load')
    await page.goto('/products')
    await page.waitForLoadState('load')
    await page.goBack()
    // Wait for the URL to settle to /about rather than relying on load state
    await page.waitForURL('**/about', { timeout: 5000 })
    expect(page.url()).toContain('/about')
  })
})
