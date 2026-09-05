/**
 * i18n language-switch tests.
 * Verifies: EN↔AR switch flips <html dir/lang>, and every EN key has an AR
 * counterpart (translation completeness) once the lazy Arabic bundle is loaded.
 */
import { describe, it, expect, beforeEach } from 'vitest'
import i18n, { setLanguage } from '@/i18n'

/** Flatten a nested translation object into dot-path leaf keys. */
function flattenKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) => {
    const path = prefix ? `${prefix}.${k}` : k
    return v && typeof v === 'object' && !Array.isArray(v)
      ? flattenKeys(v as Record<string, unknown>, path)
      : [path]
  })
}

describe('i18n language switching', () => {
  beforeEach(async () => {
    await setLanguage('en')
  })

  it('switches to Arabic and sets dir=rtl + lang=ar on <html>', async () => {
    await setLanguage('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(document.documentElement.lang).toBe('ar')
  })

  it('switches back to English and sets dir=ltr + lang=en', async () => {
    await setLanguage('ar')
    await setLanguage('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(document.documentElement.lang).toBe('en')
  })

  it('every EN translation key has an AR counterpart', async () => {
    // Ensure the lazy Arabic bundle is loaded before reading it.
    await setLanguage('ar')
    const en = i18n.getResourceBundle('en', 'translation') as Record<string, unknown>
    const ar = i18n.getResourceBundle('ar', 'translation') as Record<string, unknown>
    const enKeys = flattenKeys(en)
    const arKeys = new Set(flattenKeys(ar))
    const missingInAR = enKeys.filter((k) => !arKeys.has(k))
    expect(missingInAR).toEqual([])
  })

  it('every translated landing page namespace exists in both locales', async () => {
    await setLanguage('ar')
    const en = i18n.getResourceBundle('en', 'translation') as { landing?: Record<string, unknown> }
    const ar = i18n.getResourceBundle('ar', 'translation') as { landing?: Record<string, unknown> }
    const pages = ['common', 'urea_jordan']
    for (const p of pages) {
      expect(en.landing?.[p], `en.landing.${p}`).toBeDefined()
      expect(ar.landing?.[p], `ar.landing.${p}`).toBeDefined()
    }
  })
})
