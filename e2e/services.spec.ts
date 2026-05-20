import { test, expect } from '@playwright/test'

test.describe('Services page', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    await page.goto('/services')
    await page.waitForLoadState('load')
  })

  test('renders hero heading', async ({ page }) => {
    await expect(page.locator('h1').first()).toBeVisible()
  })

  test('page title contains Trilogy', async ({ page }) => {
    expect(await page.title()).toContain('Trilogy')
  })

  test('service cards are rendered', async ({ page }) => {
    // At least the Global Sourcing card should be visible
    const sourcing = page.getByText(/global sourcing/i).first()
    await sourcing.scrollIntoViewIfNeeded()
    await expect(sourcing).toBeVisible()
  })

  test('logistics service is visible', async ({ page }) => {
    const logistics = page.getByText(/logistics/i).first()
    await logistics.scrollIntoViewIfNeeded()
    await expect(logistics).toBeVisible()
  })

  test('quality assurance service is visible', async ({ page }) => {
    const quality = page.getByText(/quality/i).first()
    await quality.scrollIntoViewIfNeeded()
    await expect(quality).toBeVisible()
  })

  test('trade finance service is visible', async ({ page }) => {
    const finance = page.getByText(/trade finance/i).first()
    await finance.scrollIntoViewIfNeeded()
    await expect(finance).toBeVisible()
  })

  test('CTA button links to contact page', async ({ page }) => {
    const ctaLinks = page.getByRole('link', { name: /quote|rfq|contact|enquire/i })
    await expect(ctaLinks.first()).toBeVisible()
  })

  test('SGS or inspection certification is mentioned', async ({ page }) => {
    const sgs = page.getByText(/sgs|intertek|certified/i).first()
    await sgs.scrollIntoViewIfNeeded()
    await expect(sgs).toBeVisible()
  })

  test('footer is visible', async ({ page }) => {
    await expect(page.locator('footer')).toBeVisible()
  })

  test('process steps are rendered', async ({ page }) => {
    // Process steps have kpis like 24h, 40+, 100%, SGS, 98%
    const step = page.getByText('24h').first()
    await step.scrollIntoViewIfNeeded()
    await expect(step).toBeVisible()
  })

  test('logistics path section is present', async ({ page }) => {
    // The page includes a route / logistics path visual
    const logisticsSec = page.locator('section').filter({ hasText: /logistics|shipping|route/i }).first()
    await logisticsSec.scrollIntoViewIfNeeded()
    await expect(logisticsSec).toBeVisible()
  })
})
