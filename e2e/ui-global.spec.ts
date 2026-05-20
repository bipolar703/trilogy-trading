import { test, expect } from '@playwright/test'

// ─── Cookie Banner ──────────────────────────────────────────────────────────

test.describe('Cookie banner', () => {
  test.beforeEach(async ({ page }) => {
    // Clear consent so banner appears
    await page.addInitScript(() => {
      localStorage.removeItem('trilogy-cookie-consent')
    })
    await page.goto('/')
    await page.waitForLoadState('load')
    // Banner has a 2s animation delay — wait for it to become interactive
    await page.waitForTimeout(3000)
  })

  test('cookie banner appears when no consent is stored', async ({ page }) => {
    const banner = page.getByRole('button', { name: /accept/i }).first()
    await expect(banner).toBeVisible()
  })

  test('accept button hides the banner', async ({ page }) => {
    const acceptBtn = page.getByRole('button', { name: /accept/i }).first()
    await acceptBtn.click()
    // After accepting, the button should be gone
    await expect(acceptBtn).not.toBeVisible()
  })

  test('decline button hides the banner', async ({ page }) => {
    const declineBtn = page.getByRole('button', { name: /decline/i }).first()
    await declineBtn.click()
    await expect(declineBtn).not.toBeVisible()
  })

  test('accept button stores consent in localStorage', async ({ page }) => {
    await page.getByRole('button', { name: /accept/i }).first().click()
    const consent = await page.evaluate(() => localStorage.getItem('trilogy-cookie-consent'))
    expect(consent).toBe('accepted')
  })

  test('decline button stores declined consent in localStorage', async ({ page }) => {
    await page.getByRole('button', { name: /decline/i }).first().click()
    const consent = await page.evaluate(() => localStorage.getItem('trilogy-cookie-consent'))
    expect(consent).toBe('declined')
  })

  test('learn more / details toggle works', async ({ page }) => {
    const learnMore = page.getByRole('button', { name: /learn more|details/i }).first()
    await learnMore.click()
    // Details section should expand — looking for cookie type labels
    await expect(page.getByText(/essential/i).first()).toBeVisible()
    await expect(page.getByText(/analytics/i).first()).toBeVisible()
  })

  test('banner does not appear after accepting', async ({ page }) => {
    await page.getByRole('button', { name: /accept/i }).first().click()
    // Reload the page
    await page.reload()
    await page.waitForLoadState('load')
    // Banner should not appear again
    const banner = page.getByRole('button', { name: /^accept$/i })
    await expect(banner).not.toBeVisible()
  })
})

// ─── WhatsApp Button ────────────────────────────────────────────────────────

test.describe('WhatsApp button', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    await page.goto('/')
    await page.waitForLoadState('load')
  })

  // The floating WhatsApp button has aria-label = t('common.whatsapp_label') = "Chat on WhatsApp"
  test('WhatsApp button is visible on home page', async ({ page }) => {
    const btn = page.getByRole('link', { name: 'Chat on WhatsApp' })
    await expect(btn).toBeVisible()
  })

  test('WhatsApp link has correct href with phone number', async ({ page }) => {
    const btn = page.getByRole('link', { name: 'Chat on WhatsApp' })
    const href = await btn.getAttribute('href')
    expect(href).toMatch(/wa\.me\/\d+/)
  })

  test('WhatsApp link opens in new tab', async ({ page }) => {
    const btn = page.getByRole('link', { name: 'Chat on WhatsApp' })
    const target = await btn.getAttribute('target')
    expect(target).toBe('_blank')
  })

  test('WhatsApp button is visible on products page', async ({ page }) => {
    await page.goto('/products')
    await page.waitForLoadState('load')
    await expect(page.getByRole('link', { name: 'Chat on WhatsApp' })).toBeVisible()
  })

  test('WhatsApp button is visible on contact page', async ({ page }) => {
    await page.goto('/contact')
    await page.waitForLoadState('load')
    await expect(page.getByRole('link', { name: 'Chat on WhatsApp' })).toBeVisible()
  })
})

// ─── Mobile Navigation ──────────────────────────────────────────────────────

test.describe('Mobile navigation', () => {
  test.use({ viewport: { width: 390, height: 844 } }) // iPhone 14 viewport

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    await page.goto('/')
    await page.waitForLoadState('load')
  })

  test('hamburger menu button is visible on mobile', async ({ page }) => {
    const hamburger = page.getByRole('button', { name: /toggle menu/i })
    await expect(hamburger).toBeVisible()
  })

  test('clicking hamburger opens mobile menu', async ({ page }) => {
    await page.getByRole('button', { name: /toggle menu/i }).click()
    await expect(page.locator('#mobile-menu')).toBeVisible()
  })

  test('mobile menu contains Products link', async ({ page }) => {
    await page.getByRole('button', { name: /toggle menu/i }).click()
    const productsLink = page.locator('#mobile-menu').getByRole('link', { name: /products/i })
    await expect(productsLink).toBeVisible()
  })

  test('mobile menu contains Services link', async ({ page }) => {
    await page.getByRole('button', { name: /toggle menu/i }).click()
    const servicesLink = page.locator('#mobile-menu').getByRole('link', { name: /services/i })
    await expect(servicesLink).toBeVisible()
  })

  test('mobile menu contains Markets link', async ({ page }) => {
    await page.getByRole('button', { name: /toggle menu/i }).click()
    const marketsLink = page.locator('#mobile-menu').getByRole('link', { name: /markets/i })
    await expect(marketsLink).toBeVisible()
  })

  test('mobile menu contains About link', async ({ page }) => {
    await page.getByRole('button', { name: /toggle menu/i }).click()
    const aboutLink = page.locator('#mobile-menu').getByRole('link', { name: /about/i })
    await expect(aboutLink).toBeVisible()
  })

  test('mobile menu contains Contact CTA', async ({ page }) => {
    await page.getByRole('button', { name: /toggle menu/i }).click()
    const contactLink = page.locator('#mobile-menu').getByRole('link', { name: /contact|quote|rfq/i })
    await expect(contactLink).toBeVisible()
  })

  test('mobile menu contains Track link', async ({ page }) => {
    await page.getByRole('button', { name: /toggle menu/i }).click()
    const trackLink = page.locator('#mobile-menu').getByRole('link', { name: /track/i })
    await expect(trackLink).toBeVisible()
  })

  test('mobile menu contains Blog link', async ({ page }) => {
    await page.getByRole('button', { name: /toggle menu/i }).click()
    const blogLink = page.locator('#mobile-menu').getByRole('link', { name: /blog/i })
    await expect(blogLink).toBeVisible()
  })

  test('clicking mobile Products link navigates to /products', async ({ page }) => {
    await page.getByRole('button', { name: /toggle menu/i }).click()
    await page.locator('#mobile-menu').getByRole('link', { name: /products/i }).click()
    await page.waitForLoadState('load')
    expect(page.url()).toContain('/products')
  })

  test('mobile menu closes when navigating to a page', async ({ page }) => {
    await page.getByRole('button', { name: /toggle menu/i }).click()
    await expect(page.locator('#mobile-menu')).toBeVisible()
    await page.locator('#mobile-menu').getByRole('link', { name: /about/i }).click()
    await page.waitForLoadState('load')
    // After navigation, menu should be gone
    await expect(page.locator('#mobile-menu')).not.toBeVisible()
  })

  test('language toggle button is in mobile menu', async ({ page }) => {
    await page.getByRole('button', { name: /toggle menu/i }).click()
    // The language toggle button text content is "AR" (in English mode) or "EN" (in Arabic mode)
    // Use text filter since the accessible name comes from aria-label, not text content
    const langBtn = page.locator('#mobile-menu').locator('button').filter({ hasText: /^AR$|^EN$/i })
    await expect(langBtn).toBeVisible()
  })
})

// ─── Navbar — Desktop navigation links ─────────────────────────────────────

test.describe('Navbar — additional desktop links', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    await page.goto('/')
    await page.waitForLoadState('load')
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

  test('logo link navigates back to home', async ({ page }) => {
    await page.goto('/about')
    await page.waitForLoadState('load')
    await page.getByRole('link', { name: /trilogy trading home/i }).first().click()
    await page.waitForLoadState('load')
    expect(page.url()).toMatch(/\/$|\/\?/)
  })

  test('language toggle button is visible', async ({ page }) => {
    const langBtn = page.getByRole('button', { name: /switch to english|التبديل إلى العربية/i })
    await expect(langBtn).toBeVisible()
  })

  test('language toggle switches to Arabic', async ({ page }) => {
    const langBtn = page.getByRole('button', { name: /التبديل إلى العربية/i })
    await langBtn.click()
    await page.waitForTimeout(300)
    // After switching, the button should now say "EN" and lang attr should be "ar"
    const htmlLang = await page.locator('html').getAttribute('lang')
    expect(htmlLang).toBe('ar')
  })

  test('language toggle switches back to English', async ({ page }) => {
    // Switch to Arabic first
    await page.getByRole('button', { name: /التبديل إلى العربية/i }).click()
    await page.waitForTimeout(300)
    // Switch back to English
    const enBtn = page.getByRole('button', { name: /switch to english/i })
    await enBtn.click()
    await page.waitForTimeout(300)
    const htmlLang = await page.locator('html').getAttribute('lang')
    expect(htmlLang).toBe('en')
  })
})

// ─── Footer newsletter ──────────────────────────────────────────────────────

test.describe('Footer newsletter form', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
      localStorage.removeItem('trilogy_newsletter_email')
    })
    await page.goto('/')
    await page.waitForLoadState('load')
  })

  test('newsletter input is visible in footer', async ({ page }) => {
    const footer = page.locator('footer')
    const emailInput = footer.locator('input[type="email"]')
    await emailInput.scrollIntoViewIfNeeded()
    await expect(emailInput).toBeVisible()
  })

  test('submitting invalid email shows error', async ({ page }) => {
    const footer = page.locator('footer')
    const emailInput = footer.locator('input[type="email"]')
    await emailInput.scrollIntoViewIfNeeded()
    await emailInput.fill('notanemail')
    await footer.getByRole('button', { name: /subscribe|submit|notify/i }).first().click()
    // An error message should appear
    const error = footer.locator('text=/invalid|valid email|error/i')
    await expect(error.first()).toBeVisible()
  })

  test('submitting valid email shows success state', async ({ page }) => {
    const footer = page.locator('footer')
    const emailInput = footer.locator('input[type="email"]')
    await emailInput.scrollIntoViewIfNeeded()
    await emailInput.fill('test@example.com')
    await footer.getByRole('button', { name: /subscribe|submit|notify/i }).first().click()
    // Success state — input should disappear and confirmation shown
    await expect(emailInput).not.toBeVisible()
  })

  test('footer navigation links are present', async ({ page }) => {
    const footer = page.locator('footer')
    const productsLink = footer.getByRole('link', { name: /products/i }).first()
    await productsLink.scrollIntoViewIfNeeded()
    await expect(productsLink).toBeVisible()
  })

  test('footer contact email link is present', async ({ page }) => {
    const footer = page.locator('footer')
    const emailLink = footer.locator('a[href*="mailto"]').first()
    await emailLink.scrollIntoViewIfNeeded()
    await expect(emailLink).toBeVisible()
  })

  test('footer Get a Quote CTA button is present', async ({ page }) => {
    const footer = page.locator('footer')
    const cta = footer.getByRole('link', { name: /quote|rfq|contact/i }).first()
    await cta.scrollIntoViewIfNeeded()
    await expect(cta).toBeVisible()
  })
})

// ─── Skip to main content ───────────────────────────────────────────────────

test.describe('Accessibility — skip link', () => {
  test('skip-to-content link exists on every page', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    const routes = ['/', '/products', '/services', '/about', '/contact']
    for (const route of routes) {
      await page.goto(route)
      await page.waitForLoadState('load')
      const skipLink = page.getByRole('link', { name: /skip to main content/i })
      await expect(skipLink).toBeAttached()
    }
  })
})
