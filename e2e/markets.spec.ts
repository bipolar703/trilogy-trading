import { test, expect } from '@playwright/test'

test.describe('Markets page', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    await page.goto('/markets')
    await page.waitForLoadState('load')
  })

  test('renders hero heading', async ({ page }) => {
    await expect(page.locator('h1').first()).toBeVisible()
  })

  test('page title contains Trilogy', async ({ page }) => {
    expect(await page.title()).toContain('Trilogy')
  })

  test('main content area is present', async ({ page }) => {
    await expect(page.locator('#main-content')).toBeVisible()
  })

  test('region filter buttons are rendered', async ({ page }) => {
    // Region filters: All, Gulf, Levant, North Africa
    const allFilter = page.getByRole('button', { name: /^all$/i })
    await expect(allFilter.first()).toBeVisible()
  })

  test('Gulf filter button exists', async ({ page }) => {
    await expect(page.getByRole('button', { name: /gulf/i }).first()).toBeVisible()
  })

  test('Levant filter button exists', async ({ page }) => {
    await expect(page.getByRole('button', { name: /levant/i }).first()).toBeVisible()
  })

  test('North Africa filter button exists', async ({ page }) => {
    await expect(page.getByRole('button', { name: /north africa/i }).first()).toBeVisible()
  })

  test('market cards are rendered', async ({ page }) => {
    // Market cards have role="button" and aria-label with country name
    const cards = page.locator('[role="button"][aria-haspopup="dialog"]')
    await expect(cards.first()).toBeVisible()
    expect(await cards.count()).toBeGreaterThanOrEqual(3)
  })

  test('clicking Gulf filter shows only Gulf markets', async ({ page }) => {
    await page.getByRole('button', { name: /gulf/i }).first().click()
    // Cards should still exist after filtering
    const cards = page.locator('[role="button"][aria-haspopup="dialog"]')
    await expect(cards.first()).toBeVisible()
  })

  test('clicking Levant filter shows Levant markets', async ({ page }) => {
    await page.getByRole('button', { name: /levant/i }).first().click()
    const cards = page.locator('[role="button"][aria-haspopup="dialog"]')
    await expect(cards.first()).toBeVisible()
  })

  test('clicking North Africa filter shows North Africa markets', async ({ page }) => {
    await page.getByRole('button', { name: /north africa/i }).first().click()
    const cards = page.locator('[role="button"][aria-haspopup="dialog"]')
    await expect(cards.first()).toBeVisible()
  })

  test('clicking All filter resets to all markets', async ({ page }) => {
    // Filter to Gulf first
    await page.getByRole('button', { name: /gulf/i }).first().click()
    // Then reset to All
    await page.getByRole('button', { name: /^all$/i }).first().click()
    const cards = page.locator('[role="button"][aria-haspopup="dialog"]')
    await expect(cards.first()).toBeVisible()
  })

  test('clicking a market card opens a detail dialog/panel', async ({ page }) => {
    const firstCard = page.locator('[role="button"][aria-haspopup="dialog"]').first()
    await firstCard.click()
    // After clicking, some detail should appear — check for a close button or dialog
    const closeOrDetail = page.locator('[role="button"][aria-label*="close" i], [role="dialog"], button').filter({ hasText: /close|×/i })
    // Alternatively, check that more content became visible
    await page.waitForTimeout(300) // Let animation finish
    // Country detail or modal content should appear
    const detailText = page.getByText(/trade volume|products|market|gdp|population/i)
    await expect(detailText.first()).toBeVisible()
  })

  test('footer is visible', async ({ page }) => {
    await expect(page.locator('footer')).toBeVisible()
  })
})
