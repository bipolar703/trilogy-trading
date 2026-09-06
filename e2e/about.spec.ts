import { test, expect } from '@playwright/test'

test.describe('About page', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    await page.goto('/about')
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

  test('founding year 2014 is mentioned', async ({ page }) => {
    const year = page.getByText(/2014/).first()
    await year.scrollIntoViewIfNeeded()
    await expect(year).toBeVisible()
  })

  test('team member Ziad Shneikat is visible', async ({ page }) => {
    const member = page.getByText(/ziad/i).first()
    await member.scrollIntoViewIfNeeded()
    await expect(member).toBeVisible()
  })

  test('Managing Director role label is visible', async ({ page }) => {
    const role = page.getByText(/managing director/i).first()
    await role.scrollIntoViewIfNeeded()
    await expect(role).toBeVisible()
  })

  test('Co-Founder role is mentioned', async ({ page }) => {
    const cofounder = page.getByText(/co-founder/i).first()
    await cofounder.scrollIntoViewIfNeeded()
    await expect(cofounder).toBeVisible()
  })

  test('milestone year 2014 is in timeline', async ({ page }) => {
    // The milestone timeline has years 2014, 2016, 2019, 2022, 2026 (MILESTONE_YEARS in About.tsx)
    const milestones = page.getByText('2014')
    await milestones.first().scrollIntoViewIfNeeded()
    await expect(milestones.first()).toBeVisible()
  })

  test('Jordan / Amman location is mentioned', async ({ page }) => {
    // Avoid scrollIntoViewIfNeeded on framer-motion elements that may be "not stable".
    // Use toBeVisible() directly — it retries until the element appears.
    await expect(page.getByText(/amman|jordan/i).first()).toBeVisible({ timeout: 10000 })
  })

  test('core values section is visible', async ({ page }) => {
    // Values: integrity, precision, reach, speed
    const integrity = page.getByText(/integrity/i).first()
    await integrity.scrollIntoViewIfNeeded()
    await expect(integrity).toBeVisible()
  })

  test('CTA button links to contact page', async ({ page }) => {
    const cta = page.getByRole('link', { name: /contact|quote|rfq|get in touch/i }).first()
    const href = await cta.getAttribute('href')
    expect(href).toContain('/contact')
  })

  test('clicking CTA navigates to contact page', async ({ page }) => {
    const cta = page.getByRole('link', { name: /contact|quote|rfq|get in touch/i }).first()
    await cta.click()
    await page.waitForLoadState('load')
    expect(page.url()).toContain('/contact')
  })

  test('footer is visible', async ({ page }) => {
    await expect(page.locator('footer')).toBeVisible()
  })

  test('ISO certification or SGS is mentioned', async ({ page }) => {
    const cert = page.getByText(/iso|sgs|intertek/i).first()
    await cert.scrollIntoViewIfNeeded()
    await expect(cert).toBeVisible()
  })
})
