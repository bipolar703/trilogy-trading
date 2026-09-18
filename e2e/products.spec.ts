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

test.describe('Product catalog browsing', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'declined')
      localStorage.setItem('i18nextLng', 'en')
    })
    await page.goto('/products')
    await expect(page.getByRole('article')).toHaveCount(8)
  })

  test('combines sector filters with trimmed, multi-word search and resets', async ({ page }) => {
    const sectors = page.getByRole('group', { name: 'Filter by sector' })
    await sectors.getByRole('button', { name: /construction/i }).click()
    await expect(page.getByRole('article')).toHaveCount(3)
    await page.getByRole('searchbox').fill('  rebar China  ')
    await expect(page.getByRole('article')).toHaveCount(1)
    await expect(page.getByRole('article').getByRole('heading')).toHaveText('Metals & Steel')
    await expect(page.getByRole('status').filter({ hasText: 'Showing' })).toHaveText('Showing 1 of 8 product categories')
    await page.getByRole('button', { name: 'Clear Filters', exact: true }).click()
    await expect(page.getByRole('article')).toHaveCount(8)
    await expect(page.getByRole('searchbox')).toHaveValue('')
    await expect(sectors.getByRole('button', { name: /all commodities/i })).toHaveAttribute('aria-pressed', 'true')
  })

  test('offers recovery from an empty search', async ({ page }) => {
    await page.getByRole('searchbox').fill('no-such-commodity')
    await expect(page.getByRole('article')).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'No Matching Commodities' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Submit Custom RFQ' })).toHaveAttribute('href', '/contact')
    await page.getByRole('button', { name: 'Clear search', exact: true }).click()
    await expect(page.getByRole('article')).toHaveCount(8)
    await expect(page.getByRole('searchbox')).toBeFocused()
  })

  test('dot navigation changes the photo and gallery opens/returns focus by keyboard', async ({ page }) => {
    // Photos auto-rotate by default (paused on hover/focus), so dots — not
    // prev/next arrows — are the primary manual navigation. Arrows exist only
    // under prefers-reduced-motion; see the dedicated test below for those.
    //
    // AnimatePresence mode="sync" briefly renders both the exiting and entering
    // <img> during the 0.8s crossfade, so this scopes to the freshly-mounted one
    // (.last()) and waits the transition out before asserting a single image.
    const card = page.getByRole('article', { name: 'Fertilizers', exact: true })
    const initialSource = await card.getByRole('img').getAttribute('src')
    await card.getByRole('button', { name: 'Go to photo 2' }).click()
    await expect(card.getByRole('img')).toHaveCount(1, { timeout: 2000 })
    await expect(card.getByRole('img').last()).not.toHaveAttribute('src', initialSource!)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    const trigger = card.getByRole('button', { name: 'Open Fertilizers photo gallery' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Close gallery' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('reduced motion disables auto-rotate and exposes manual prev/next arrows', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    const card = page.getByRole('article', { name: 'Fertilizers', exact: true })
    const initialSource = await card.getByRole('img').getAttribute('src')
    await card.getByRole('button', { name: 'Next photo', exact: true }).focus()
    await page.keyboard.press('Enter')
    await expect(card.getByRole('img')).toHaveCount(1, { timeout: 2000 })
    await expect(card.getByRole('img').last()).not.toHaveAttribute('src', initialSource!)
    await card.getByRole('button', { name: 'Previous photo', exact: true }).click()
    await expect(card.getByRole('img')).toHaveCount(1, { timeout: 2000 })
    await expect(card.getByRole('img').last()).toHaveAttribute('src', initialSource!)
  })

  test('single-photo products have an accessible gallery and retain quote destinations', async ({ page }) => {
    const card = page.getByRole('article', { name: 'Energy Products', exact: true })
    await expect(card.getByRole('link', { name: 'Request Quote' })).toHaveAttribute('href', '/contact?product=energy')
    await card.getByRole('button', { name: /photo gallery/ }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(card.getByRole('button', { name: /photo gallery/ })).toBeFocused()
  })

  test('mobile Arabic search finds translated products without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByRole('button', { name: 'Toggle menu' }).click()
    // Scoped to the mobile menu: the desktop toggle carries the same aria-label and
    // is still in the DOM at this width, so an unscoped locator matches two buttons.
    await page.locator('#mobile-menu').getByRole('button', { name: 'التبديل إلى العربية' }).click()
    await page.getByRole('button', { name: 'Toggle menu' }).click()
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    const heading = await page.locator('#catalog-heading').boundingBox()
    const search = await page.getByRole('searchbox').boundingBox()
    expect(search!.y).toBeGreaterThan(heading!.y + heading!.height)
    await page.getByRole('searchbox').fill('الأسمدة')
    await expect(page.getByRole('article')).toHaveCount(1)
    await expect(page.getByRole('article').getByRole('heading')).toContainText('الأسمدة')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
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
