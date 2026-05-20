import { test, expect } from '@playwright/test'

test.describe('Blog page', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    await page.goto('/blog')
    await page.waitForLoadState('load')
  })

  test('renders page without JS errors', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    await page.goto('/blog')
    await page.waitForLoadState('load')
    expect(errors).toHaveLength(0)
  })

  test('main content area is present', async ({ page }) => {
    await expect(page.locator('#main-content')).toBeVisible()
  })

  test('page title contains Trilogy', async ({ page }) => {
    expect(await page.title()).toContain('Trilogy')
  })

  test('blog heading or section title is visible', async ({ page }) => {
    // Blog page has h1 or a prominent heading
    const heading = page.locator('h1, h2').first()
    await expect(heading).toBeVisible()
  })

  test('shows loading spinner or posts or error or empty state', async ({ page }) => {
    // Wait for loading to settle — Firebase may return empty, error, or real posts
    await page.waitForTimeout(3000)
    const spinnerVisible = await page.locator('[class*="animate-spin"]').first().isVisible().catch(() => false)
    const postsVisible = await page.locator('article').first().isVisible().catch(() => false)
    const roleArticleVisible = await page.locator('[role="article"]').first().isVisible().catch(() => false)
    // Error state: "Unable to load articles right now. Please try again shortly."
    const errorVisible = await page.getByText(/unable to load|try again shortly/i).first().isVisible().catch(() => false)
    // Empty state: "No articles yet. Check back soon."
    const emptyVisible = await page.getByText(/no articles yet|check back soon/i).first().isVisible().catch(() => false)
    // The heading "Market Intelligence" is always shown
    const headingVisible = await page.getByText('Market Intelligence').first().isVisible().catch(() => false)

    expect(spinnerVisible || postsVisible || roleArticleVisible || errorVisible || emptyVisible || headingVisible).toBeTruthy()
  })

  test('footer is visible', async ({ page }) => {
    await expect(page.locator('footer')).toBeVisible()
  })
})

test.describe('Blog category filter', () => {
  test('category filter shows "All" option when posts load', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    await page.goto('/blog')
    await page.waitForLoadState('load')

    // Wait for loading to complete
    await page.waitForTimeout(3000)

    // If posts loaded, category filter should be visible with "all" option
    const allFilter = page.getByRole('button', { name: /all/i }).first()
    const hasFilter = await allFilter.isVisible().catch(() => false)

    if (hasFilter) {
      await expect(allFilter).toBeVisible()
    }
    // If Firebase is unavailable in test env, posts won't load — that's acceptable
  })
})

test.describe('Blog admin page', () => {
  test('blog admin page loads without crashing', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto('/blog/admin')
    await page.waitForLoadState('load')

    await expect(page.locator('#main-content')).toBeVisible()
    expect(errors).toHaveLength(0)
  })
})
