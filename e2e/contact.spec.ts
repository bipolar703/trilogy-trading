import { test, expect } from '@playwright/test'

test.describe('Contact / RFQ Wizard', () => {
  test.beforeEach(async ({ page }) => {
    // Pre-accept cookies so the banner never intercepts pointer events
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    await page.goto('/contact')
    await page.waitForLoadState('load')
  })

  test('renders hero heading', async ({ page }) => {
    await expect(page.locator('h1').first()).toBeVisible()
  })

  test('shows step 1 — product selection', async ({ page }) => {
    // Step indicator should show step 1 active
    await expect(page.getByText(/commodities|sourcing|product/i).first()).toBeVisible()

    // Product selection grid — at least 4 category buttons (aria-pressed marks each option)
    const productBtns = page.locator('button[aria-pressed]')
    await expect(productBtns.first()).toBeVisible()
    expect(await productBtns.count()).toBeGreaterThanOrEqual(4)
  })

  test('step 1 → step 2: select product and advance', async ({ page }) => {
    // Click first product button
    await page.getByRole('button', { name: /fertilizer/i }).first().click()

    // Click Next
    await page.getByRole('button', { name: /next/i }).click()

    // Should now show step 2 fields (volume / destination)
    await expect(page.getByPlaceholder(/MT|destination|e\.g\./i).first()).toBeVisible()
  })

  test('step 2 → step 3: fill shipment details', async ({ page }) => {
    // Step 1: pick product
    await page.getByRole('button', { name: /metals/i }).first().click()
    await page.getByRole('button', { name: /next/i }).click()

    // Step 2: fill volume and destination
    await page.getByPlaceholder(/MT|volume/i).first().fill('100 MT')
    await page.getByPlaceholder(/destination|aqaba/i).first().fill('Dubai, UAE')
    await page.getByRole('button', { name: /next/i }).click()

    // Step 3: timeline and payment buttons should appear
    const timelineBtn = page.getByRole('button', { name: /urgent|standard|planned|flexible/i }).first()
    await expect(timelineBtn).toBeVisible()
  })

  test('step 3 → step 4: select timeline and payment', async ({ page }) => {
    // Step 1
    await page.getByRole('button', { name: /energy/i }).first().click()
    await page.getByRole('button', { name: /next/i }).click()

    // Step 2
    await page.getByPlaceholder(/MT|volume/i).first().fill('50 MT')
    await page.getByPlaceholder(/destination|aqaba/i).first().fill('Amman, Jordan')
    await page.getByRole('button', { name: /next/i }).click()

    // Step 3: wait for timeline buttons to appear, pick timeline + payment
    await expect(page.getByRole('button', { name: /standard/i }).first()).toBeVisible({ timeout: 5000 })
    await page.getByRole('button', { name: /standard/i }).first().click()
    await page.getByRole('button', { name: /letter of credit/i }).first().click()
    await page.getByRole('button', { name: /next/i }).click()

    // AnimatePresence mode="wait" with reducedMotion may delay the step 4 mount —
    // wait briefly for the exit/enter cycle to settle before asserting.
    await page.waitForTimeout(800)

    // Step 4: contact details — use IDs to avoid placeholder-matching ambiguity
    await expect(page.locator('#rfq-name')).toBeVisible({ timeout: 5000 })
    await expect(page.locator('#rfq-company')).toBeVisible()
    await expect(page.locator('#rfq-email')).toBeVisible()
  })

  test('back button returns to previous step', async ({ page }) => {
    // Advance to step 2
    await page.getByRole('button', { name: /fertilizer/i }).first().click()
    await page.getByRole('button', { name: /next/i }).click()

    // Verify we're on step 2
    await expect(page.getByPlaceholder(/MT|volume/i).first()).toBeVisible()

    // Go back
    await page.getByRole('button', { name: /back/i }).click()

    // Should be back on product selection (no volume/destination input)
    const volumeInput = page.getByPlaceholder(/MT|volume/i)
    await expect(volumeInput).toHaveCount(0)
  })

  test('validation blocks empty step 1 advance', async ({ page }) => {
    // Try to advance without selecting a product
    await page.getByRole('button', { name: /next/i }).click()

    // Should show an error message and stay on step 1
    const error = page.getByText(/select|required|product/i)
    await expect(error.first()).toBeVisible()
  })

  test('contact info sidebar shows company details', async ({ page }) => {
    await expect(page.getByText(/amman|jordan/i).first()).toBeVisible()
  })
})
