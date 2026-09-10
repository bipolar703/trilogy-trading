import { test, expect } from '@playwright/test'

test('pozzolana specs table has no untranslated English labels in Arabic', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('trilogy-cookie-consent', 'accepted')
  })
  // The URL is what selects the language, not a stored preference: seeding
  // i18nextLng and loading the English URL renders English by design, since a
  // stored preference deciding the language is what let an /ar URL serve English
  // prose to a crawler.
  await page.goto('/ar/products/pozzolana')
  await page.waitForLoadState('load')
  await page.waitForTimeout(3500)

  const body = await page.locator('#main-content').innerText()
  for (const s of ['SGS COMPLIANT', 'Analysis Hub', 'Standard']) {
    expect(body, `"${s}" should be translated`).not.toContain(s)
  }
  for (const s of ['مطابق لـ SGS', 'مختبرات التحليل', 'المعيار']) {
    expect(body, `"${s}" should render`).toContain(s)
  }
})
