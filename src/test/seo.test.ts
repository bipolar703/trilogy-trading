/**
 * SEO metadata guards.
 *
 * A title or description is only worth writing if it survives the SERP, and a
 * route is only optimized if it actually has its own entry — getSEO() falls back
 * to the home page silently, which is how /products/pozzolana ended up shipping
 * the home page's keywords without anyone noticing.
 */
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { getSEO } from '@/utils/seo'
import { buildTitle, clampDescription } from '@/components/SEO'
import { slugify } from '@/lib/blogGenerator'
import { getBreadcrumbsForPath } from '@/utils/schema'
import { localizedPath, localeFromPath } from '@/utils/localePath'

// Read the route list out of the prerender script rather than importing it —
// prerender.ts launches a browser at module load.
const prerenderSrc = readFileSync('scripts/prerender.ts', 'utf8').replace(/\r/g, '')
const ROUTES = [...prerenderSrc.matchAll(/^ {2}'(\/[^']*)',$/gm)].map((m) => m[1])

describe('prerendered routes', () => {
  it('finds the route list in prerender.ts', () => {
    expect(ROUTES.length).toBeGreaterThan(15)
    expect(ROUTES).toContain('/products/pozzolana')
  })

  it('gives every route its own SEO entry, not the home fallback', () => {
    const home = getSEO('/')
    const fellBack = ROUTES.filter((r) => r !== '/' && getSEO(r) === home)
    expect(fellBack).toEqual([])
  })

  it('renders every title inside the ~60 char SERP budget', () => {
    const tooLong = ROUTES
      .map((r) => buildTitle(getSEO(r).title))
      .filter((t) => t.length > 60)
    expect(tooLong).toEqual([])
  })
})

describe('buildTitle', () => {
  it('appends the brand', () => {
    expect(buildTitle('Silica Sand')).toBe('Silica Sand | Trilogy Trading')
  })

  it('does not append a brand the title already carries', () => {
    expect(buildTitle('Commodity Prices | Trilogy Trading')).toBe('Commodity Prices | Trilogy Trading')
    expect(buildTitle('Trilogy Trading — Fertilizer Supplier')).toBe('Trilogy Trading — Fertilizer Supplier')
  })

  it('falls back to the full company name when untitled', () => {
    expect(buildTitle()).toContain('Trilogy Supplies Commercial Agencies Trading LLC')
  })
})

describe('clampDescription', () => {
  it('leaves a description inside the budget untouched', () => {
    const short = 'Jordan-based B2B commodity broker since 2014.'
    expect(clampDescription(short)).toBe(short)
  })

  it('clamps a long blog excerpt on a word boundary', () => {
    const long = 'word '.repeat(100).trim()
    const out = clampDescription(long)
    expect(out.length).toBeLessThanOrEqual(158)
    expect(out.endsWith('word…')).toBe(true)
  })

  it('drops trailing punctuation before the ellipsis', () => {
    const out = clampDescription(`${'a'.repeat(140)} tail, more words here to force a cut`)
    expect(out).not.toContain(',…')
  })
})

describe('slugify', () => {
  it('cuts the 60 char cap on a word boundary', () => {
    expect(slugify('Navigating Steel Rebar Import Costs: Iraq and Jordan Market Analysis'))
      .toBe('navigating-steel-rebar-import-costs-iraq-and-jordan-market')
  })

  it('never ends mid-word or on a separator', () => {
    const slug = slugify("DAP Fertilizer Demand Outlook: Navigating North Africa's Agricultural Imperatives")
    expect(slug.length).toBeLessThanOrEqual(60)
    expect(slug.endsWith('-')).toBe(false)
    expect(slug).toBe('dap-fertilizer-demand-outlook-navigating-north-africas')
  })

  it('leaves a short title whole', () => {
    expect(slugify('Red Sea Freight Update')).toBe('red-sea-freight-update')
  })

  it('turns underscores into separators instead of deleting them', () => {
    expect(slugify('Steel_Rebar_Specs')).toBe('steel-rebar-specs')
  })

  it('hard-cuts a single unbroken word', () => {
    expect(slugify('a'.repeat(80))).toBe('a'.repeat(60))
  })
})

describe('getBreadcrumbsForPath', () => {
  it('never emits a breadcrumb with an empty name', () => {
    for (const path of ['/products/', '/blog/', '/products//', '/about/']) {
      const items = getBreadcrumbsForPath(path)
      expect(items, path).not.toBeNull()
      for (const item of items!) expect(item.name, path).not.toBe('')
    }
  })

  it('treats a trailing slash as the same route', () => {
    expect(getBreadcrumbsForPath('/products/')).toEqual(getBreadcrumbsForPath('/products'))
    expect(getBreadcrumbsForPath('/products/pozzolana/'))
      .toEqual(getBreadcrumbsForPath('/products/pozzolana'))
  })

  it('still maps the bare home path', () => {
    expect(getBreadcrumbsForPath('/')).not.toBeNull()
  })
})

describe('locale-prefixed URLs', () => {
  it('maps an Arabic path back to its English SEO entry', () => {
    expect(getSEO('/ar/products')).toEqual(getSEO('/products'))
    expect(getSEO('/ar')).toEqual(getSEO('/'))
  })

  it('builds breadcrumbs for Arabic paths instead of returning null', () => {
    expect(getBreadcrumbsForPath('/ar/products')).toEqual(getBreadcrumbsForPath('/products'))
    expect(getBreadcrumbsForPath('/ar/products/pozzolana'))
      .toEqual(getBreadcrumbsForPath('/products/pozzolana'))
  })

  it('round-trips a path through both locales', () => {
    expect(localizedPath('/products', 'ar')).toBe('/ar/products')
    expect(localizedPath('/', 'ar')).toBe('/ar')
    expect(localizedPath('/ar/products', 'en')).toBe('/products')
    expect(localizedPath('/ar/products', 'ar')).toBe('/ar/products')
  })

  it('reads the locale off the path without matching lookalike routes', () => {
    expect(localeFromPath('/ar')).toBe('ar')
    expect(localeFromPath('/ar/blog')).toBe('ar')
    expect(localeFromPath('/products')).toBe('en')
    expect(localeFromPath('/arrivals')).toBe('en')
  })
})
