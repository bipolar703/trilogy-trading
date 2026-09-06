import { test, expect } from '@playwright/test'

// Pre-accept cookies so the banner never blocks pointer events
test.use({
  storageState: undefined,
})

test.describe('Trade Desk Widget', () => {
  test.beforeEach(async ({ page }) => {
    // Seed localStorage before page load so cookie banner never appears
    await page.addInitScript(() => {
      localStorage.setItem('trilogy-cookie-consent', 'accepted')
    })
    await page.goto('/')
    await page.waitForLoadState('load')

    // Two separate things block this button right after load, in sequence: the full-screen
    // page-loader overlay (z-9998), and then App.tsx hiding the shell (opacity:0 /
    // pointer-events:none) whenever the hero CTA or the footer is in view. Rather than
    // encode both rules, wait for the condition that actually matters — the button is the
    // topmost element at its own centre — while parking the viewport between hero and footer.
    // Scroll is recomputed each poll because the home page's sections are React.lazy, so the
    // document keeps growing and a fixed offset can land on the footer.
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const btn = document.querySelector('button[aria-label="Trade Desk"]')
            if (!btn) return 'no-button'
            window.scrollTo(0, Math.round(document.body.scrollHeight * 0.35))
            const r = btn.getBoundingClientRect()
            const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
            return btn.contains(top) ? 'clickable' : 'blocked'
          }),
        { timeout: 20_000 },
      )
      .toBe('clickable')
  })

  // The shell button's aria-label = t('chat.open_button') = "Trade Desk"
  test('Trade Desk button is visible on the page', async ({ page }) => {
    const btn = page.getByRole('button', { name: /^trade desk$/i })
    await expect(btn).toBeVisible()
  })

  test('clicking Trade Desk button opens the chat panel', async ({ page }) => {
    await page.getByRole('button', { name: /^trade desk$/i }).click()

    // The panel header should appear
    const panel = page.getByText(/trade desk/i).first()
    await expect(panel).toBeVisible()
  })

  test('chat panel shows greeting message', async ({ page }) => {
    await page.getByRole('button', { name: /^trade desk$/i }).click()

    // Wait for the greeting message from the agent
    const greeting = page.getByText(/welcome|hello|trilogy/i)
    await expect(greeting.first()).toBeVisible({ timeout: 5000 })
  })

  test('chat input is present when panel is open', async ({ page }) => {
    await page.getByRole('button', { name: /^trade desk$/i }).click()

    const input = page.getByRole('textbox', { name: /chat message/i })
    await expect(input).toBeVisible()
  })

  test('mode switcher shows Chat and Voice tabs', async ({ page }) => {
    await page.getByRole('button', { name: /^trade desk$/i }).click()

    await expect(page.getByRole('button', { name: /chat mode/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /voice mode/i })).toBeVisible()
  })

  test('switching to Voice mode shows voice UI', async ({ page }) => {
    await page.getByRole('button', { name: /^trade desk$/i }).click()

    // Switch to voice mode
    await page.getByRole('button', { name: /voice mode/i }).click()

    // Voice mode should show start call button
    await expect(page.getByRole('button', { name: /start voice call/i })).toBeVisible()
  })

  test('clicking Trade Desk button again closes the panel', async ({ page }) => {
    const btn = page.getByRole('button', { name: /^trade desk$/i })
    await btn.click()

    // Panel is open — wait for it to appear
    await expect(page.getByRole('textbox', { name: /chat message/i })).toBeVisible()

    // Dispatch click directly on the button (bypasses panel footer pointer-event overlay)
    await btn.dispatchEvent('click')

    // After closing, the chat input should be gone
    await expect(page.getByRole('textbox', { name: /chat message/i })).not.toBeVisible()
  })

  test('send button is disabled when input is empty', async ({ page }) => {
    await page.getByRole('button', { name: /^trade desk$/i }).click()

    const sendBtn = page.getByRole('button', { name: /send message/i })
    await expect(sendBtn).toBeDisabled()
  })

  test('send button enables when user types a message', async ({ page }) => {
    await page.getByRole('button', { name: /^trade desk$/i }).click()

    const input = page.getByRole('textbox', { name: /chat message/i })
    await input.fill('I need fertilizers')

    const sendBtn = page.getByRole('button', { name: /send message/i })
    await expect(sendBtn).toBeEnabled()
  })
})
