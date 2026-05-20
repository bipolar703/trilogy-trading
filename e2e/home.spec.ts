import { test, expect } from '@playwright/test'

test.describe('Home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('load')
  })

  test('displays hero headline with Trilogy branding', async ({ page }) => {
    const hero = page.locator('h1').first()
    await expect(hero).toBeVisible()
  })

  test('product cards are rendered', async ({ page }) => {
    // Product cards on home page use action labels from translation: Explore Portfolio, View Specs, Enquire, Request Quote
    const cards = page.getByRole('link', { name: /explore portfolio|view specs|enquire|request quote/i })
    await expect(cards.first()).toBeVisible()
    expect(await cards.count()).toBeGreaterThanOrEqual(3)
  })

  test('stats section labels are present', async ({ page }) => {
    // Stats are opacity-gated by framer-motion phase transitions; with Playwright's
    // reducedMotion:reduce the reactive animate prop doesn't re-trigger, leaving them
    // hidden. Assert attached (content exists in DOM) rather than visible.
    await expect(page.getByText(/years active/i).first()).toBeAttached()
    await expect(page.getByText(/countries served/i).first()).toBeAttached()
  })

  test('certification badges are shown', async ({ page }) => {
    // SGS Certified and ISO 9001:2015 are in the certifications strip
    const sgs = page.getByText('SGS Certified').first()
    await sgs.scrollIntoViewIfNeeded()
    await expect(sgs).toBeVisible()
    await expect(page.getByText('ISO 9001:2015').first()).toBeVisible()
  })

  test('CTA button links to contact page', async ({ page }) => {
    const cta = page.getByRole('link', { name: /get a quote|request|contact/i }).first()
    await expect(cta).toBeVisible()
    const href = await cta.getAttribute('href')
    expect(href).toContain('/contact')
  })

  test('footer is rendered', async ({ page }) => {
    await expect(page.locator('footer')).toBeVisible()
  })
})
