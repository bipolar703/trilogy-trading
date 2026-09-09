import { test, expect } from '@playwright/test'

test('pozzolana specs table has no untranslated English labels in Arabic', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('trilogy-cookie-consent', 'accepted')
    localStorage.setItem('i18nextLng', 'ar')
  })
  await page.goto('/products/pozzolana')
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
