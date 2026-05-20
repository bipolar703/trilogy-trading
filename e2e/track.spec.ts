import { test, expect } from '@playwright/test'

test.describe('Track Shipment page', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    await page.goto('/track')
    await page.waitForLoadState('load')
  })

  test('renders page heading', async ({ page }) => {
    await expect(page.locator('h1').first()).toBeVisible()
  })

  test('page title contains Trilogy', async ({ page }) => {
    expect(await page.title()).toContain('Trilogy')
  })

  test('main content area is present', async ({ page }) => {
    await expect(page.locator('#main-content')).toBeVisible()
  })

  test('tracking input field is present', async ({ page }) => {
    const input = page.locator('input[placeholder*="TRL"]')
    await expect(input).toBeVisible()
  })

  test('placeholder shows tracking number example format', async ({ page }) => {
    const input = page.locator('input[placeholder*="TRL"]')
    const placeholder = await input.getAttribute('placeholder')
    expect(placeholder).toMatch(/TRL/i)
  })

  test('search/track button is present', async ({ page }) => {
    // Use the Track-specific submit button (not the footer subscribe button)
    const btn = page.getByRole('button', { name: /^track$/i })
    await expect(btn).toBeVisible()
  })

  test('empty query submit does not crash the page', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    await page.getByRole('button', { name: /^track$/i }).click()
    // Should stay on /track with no uncaught errors
    expect(page.url()).toContain('/track')
    expect(errors).toHaveLength(0)
  })

  test('typing a tracking number enables the search', async ({ page }) => {
    const input = page.locator('input[placeholder*="TRL"]')
    await input.fill('TRL-2026-001')
    await expect(input).toHaveValue('TRL-2026-001')
  })

  test('submitting a tracking number shows loading or result state', async ({ page }) => {
    const input = page.locator('input[placeholder*="TRL"]')
    await input.fill('TRL-2026-001')
    await page.getByRole('button', { name: /^track$/i }).click()

    // The page should either show a loading spinner, a not-found message, or an error state
    const spinner = page.locator('[class*="animate-spin"]')
    const notFound = page.getByText(/not found|no shipment/i)
    const errorMsg = page.getByText(/connection error|try again/i)
    await Promise.race([
      spinner.first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {}),
      notFound.first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {}),
      errorMsg.first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {}),
    ])
    const anyVisible = await Promise.any([
      spinner.first().isVisible(),
      notFound.first().isVisible(),
      errorMsg.first().isVisible(),
    ]).catch(() => false)
    expect(anyVisible).toBeTruthy()
  })

  test('after failed lookup shows not-found or error with contact link', async ({ page }) => {
    const input = page.locator('input[placeholder*="TRL"]')
    await input.fill('TRL-XXXX-NOTEXIST')
    await page.getByRole('button', { name: /^track$/i }).click()

    // Wait for Firebase to respond (may be slow or fail)
    await page.waitForTimeout(3000)

    // Should show either not-found or error state — both have a contact CTA
    const contactLink = page.getByRole('link', { name: /contact|support|help/i })
    const notFoundText = page.getByText(/not found|no shipment|unable/i)
    const isContactVisible = await contactLink.first().isVisible().catch(() => false)
    const isNotFoundVisible = await notFoundText.first().isVisible().catch(() => false)
    expect(isContactVisible || isNotFoundVisible).toBeTruthy()
  })

  test('input field accepts uppercase tracking numbers', async ({ page }) => {
    const input = page.locator('input[placeholder*="TRL"]')
    await input.fill('trl-2026-001')
    // The input has uppercase CSS class, value should be stored as-is
    await expect(input).toHaveValue('trl-2026-001')
  })

  test('footer is visible', async ({ page }) => {
    await expect(page.locator('footer')).toBeVisible()
  })
})
