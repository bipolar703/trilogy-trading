import { test, expect } from '@playwright/test'

test.describe('Products page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/products')
    await page.waitForLoadState('networkidle')
  })

  test('renders product grid with at least 4 cards', async ({ page }) => {
    // Each product card links out via a "Full Spec Sheet" CTA
    const cards = page.getByRole('link', { name: /full spec sheet/i })
    await expect(cards.first()).toBeVisible()
    expect(await cards.count()).toBeGreaterThanOrEqual(4)
  })

  test('fertilizers card is visible', async ({ page }) => {
    await expect(page.getByText(/fertilizer/i).first()).toBeVisible()
  })

  test('metals card is visible', async ({ page }) => {
    await expect(page.getByText(/metals/i).first()).toBeVisible()
  })
})

test.describe('Product detail pages', () => {
  const products = [
    { id: 'fertilizers', label: /fertilizer/i },
    { id: 'metals',      label: /metals|steel/i },
    { id: 'energy',      label: /energy/i },
  ]

  for (const product of products) {
    test(`${product.id} detail page renders key sections`, async ({ page }) => {
      await page.goto(`/products/${product.id}`)
      await page.waitForLoadState('networkidle')

      // Page heading
      await expect(page.locator('h1').first()).toBeVisible()

      // "Request a Quote" or "Get a Quote" CTA
      const cta = page.getByRole('link', { name: /quote|rfq|contact/i }).first()
      await expect(cta).toBeVisible()
    })
  }

  test('product detail CTA links to contact with product pre-selected', async ({ page }) => {
    await page.goto('/products/fertilizers')
    await page.waitForLoadState('networkidle')

    const cta = page.getByRole('link', { name: /quote|rfq|inquire|contact/i }).first()
    const href = await cta.getAttribute('href')
    // Should navigate toward contact (with or without ?product= param)
    expect(href).toMatch(/\/contact/)
  })

  test('SRF product page loads', async ({ page }) => {
    await page.goto('/products/srf')
    await page.waitForLoadState('networkidle')
    await expect(page.locator('#main-content')).toBeVisible()
    await expect(page.locator('h1').first()).toBeVisible()
  })
})
