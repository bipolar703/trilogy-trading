import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import { hasArabicVersion, localizedPath, stripLocale } from '@/utils/localePath'
import { getSEOEntry } from '@/utils/seo'

interface SEOProps {
  title?: string
  description?: string
  keywords?: string
  path?: string
  /** Override the OG image. Defaults to the hero ship image. */
  image?: string
  /** Override the og:type. Defaults to 'website'. */
  ogType?: string
  /** ISO 8601 date string for article:modified_time and dateModified signals */
  dateModified?: string
  /** Add rel="author" link pointing to this URL (use for content-author pages) */
  authorUrl?: string
}

// Full legal name — used for og:site_name and the untitled-default case only.
// Title suffix uses BRAND_SHORT: appending the 49-char legal name to every page
// title guaranteed a >60-char title (SERP/AI-snippet truncation) on 27/28 pages.
const BASE_TITLE = 'Trilogy Supplies Commercial Agencies Trading LLC'
const BRAND_SHORT = 'Trilogy Trading'
// Arabic brand, matching how the site already refers to itself in ar.json.
const BRAND_SHORT_AR = 'ترايلوجي'
const BASE_DESC = 'Trusted B2B commodity trading for MENA markets — fertilizers, metals, energy products, and construction materials.'
const BASE_URL = 'https://www.trilogytradingllc.com'
const BASE_IMAGE = `${BASE_URL}/hero/ship-side.webp`

/**
 * Marks every tag <SEO> renders, so the prerender pipeline can tell route tags from
 * index.html's static homepage defaults (scripts/prerender.ts waits on it,
 * inject-schemas.mjs dedupeHeadTags keeps it over its static twin). react-helmet-async
 * stamped data-rh="true" itself on React 18. On React 19 it hands the tags to React's
 * native <head> hoisting instead, which stamps nothing, so the marker is set here.
 */
const rh = { 'data-rh': 'true' } as const

/** Google renders ~155-160 chars of a description. Blog excerpts were running 280-380. */
const DESC_MAX = 158

/**
 * Clamp on a word boundary so a truncated description never ends mid-word.
 * Applied here rather than at each caller: BlogPost passes a free-form Firestore
 * excerpt whose length nobody controls at the call site.
 */
export function clampDescription(text: string): string {
  if (text.length <= DESC_MAX) return text
  const cut = text.slice(0, DESC_MAX - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.\s]+$/, '')}…`
}

/** Google renders roughly 60 characters of a title before truncating. */
const TITLE_MAX = 60

/**
 * Append the brand only when the title does not already carry it. Titles now come
 * from utils/seo.ts, where several already end in "| Trilogy Trading"; without this
 * check those pages would render the brand twice.
 *
 * The brand is also dropped when it would not fit. " | Trilogy Trading" is 18
 * characters and was appended unconditionally, so a 44-character title rendered
 * at 62 and Google cut it mid-brand — the page lost the tail of its own title to
 * show a partial company name. The page titles carry the commodity and the
 * region on their own, so the bare title is the better half to keep.
 */
export function buildTitle(title?: string, isAr = false): string {
  const brand = isAr ? BRAND_SHORT_AR : BRAND_SHORT
  if (!title) {
    return isAr
      ? `${BRAND_SHORT_AR} — تجارة سلع B2B موثوقة لأسواق الشرق الأوسط`
      : `${BASE_TITLE} — Trusted B2B Commodity Trading for MENA Markets`
  }
  if (title.includes(brand)) return title
  const withBrand = `${title} | ${brand}`
  return withBrand.length <= TITLE_MAX ? withBrand : title
}

export default function SEO({
  title,
  description,
  path = '',
  image,
  ogType = 'website',
  dateModified,
  authorUrl,
}: SEOProps) {
  const { i18n } = useTranslation()
  const isAr = i18n.language?.startsWith('ar')

  // Pages pass their canonical English path. Both language URLs are derived from
  // it so hreflang always points at addresses that actually resolve.
  const basePath = stripLocale(path)

  // Callers pass English title/description (they read them from utils/seo.ts, or
  // build them from Firestore content). On an /ar URL the Arabic variants from the
  // same table win, so the SERP entry matches the language of the page body. Routes
  // with no Arabic copy yet — blog posts, whose articles are English — keep theirs.
  const arSeo = isAr ? getSEOEntry(basePath) : undefined

  const fullTitle = buildTitle(arSeo?.titleAr ?? title, isAr)
  const desc = clampDescription(arSeo?.descriptionAr ?? description ?? BASE_DESC)
  const enUrl = `${BASE_URL}${localizedPath(basePath, 'en')}`
  const arUrl = `${BASE_URL}${localizedPath(basePath, 'ar')}`

  // An English-only route reached under /ar (a blog post, via the language toggle)
  // points its canonical back at the English URL and advertises no alternates, so
  // the /ar address is never offered to search as an Arabic version of anything.
  const translated = hasArabicVersion(basePath)
  const url = isAr && translated ? arUrl : enUrl
  const ogImage = image || BASE_IMAGE

  return (
    <Helmet>
      <title {...rh}>{fullTitle}</title>
      <meta name="description" content={desc} {...rh} />
      <link rel="canonical" href={url} {...rh} />

      {/* ── GEO / Geographic meta ─────────────────────────────── */}
      <meta name="geo.region" content="JO-AM" {...rh} />
      <meta name="geo.placename" content="Amman, Jordan" {...rh} />
      <meta name="geo.position" content="31.9665;35.8695" {...rh} />
      <meta name="ICBM" content="31.9665, 35.8695" {...rh} />

      {/* ── Open Graph ────────────────────────────────────────── */}
      <meta property="og:title" content={fullTitle} {...rh} />
      <meta property="og:description" content={desc} {...rh} />
      <meta property="og:url" content={url} {...rh} />
      <meta property="og:type" content={ogType} {...rh} />
      <meta property="og:image" content={ogImage} {...rh} />
      <meta property="og:image:width" content="1200" {...rh} />
      <meta property="og:image:height" content="630" {...rh} />
      <meta property="og:image:alt" content="Trilogy Trading LLC — B2B Commodity Trading MENA" {...rh} />
      <meta property="og:site_name" content={BASE_TITLE} {...rh} />
      <meta property="og:locale" content={isAr ? 'ar_JO' : 'en_US'} {...rh} />
      <meta property="og:locale:alternate" content={isAr ? 'en_US' : 'ar_JO'} {...rh} />

      {/* ── hreflang — each language has its own crawlable URL ──────
          English is unprefixed and is x-default; Arabic lives under /ar.
          A previous version pointed en/ar/zh at one URL, which is invalid
          (and zh was never a supported locale — only en and ar ship). */}
      {translated && <link rel="alternate" hrefLang="en" href={enUrl} {...rh} />}
      {translated && <link rel="alternate" hrefLang="ar" href={arUrl} {...rh} />}
      {translated && <link rel="alternate" hrefLang="x-default" href={enUrl} {...rh} />}

      {/* ── Freshness & authorship signals ───────────────────── */}
      {dateModified && <meta property="article:modified_time" content={dateModified} {...rh} />}
      {dateModified && <meta name="dateModified" content={dateModified} {...rh} />}
      {authorUrl && <link rel="author" href={authorUrl} {...rh} />}

      {/* ── Twitter / X Card ──────────────────────────────────── */}
      <meta name="twitter:card" content="summary_large_image" {...rh} />
      <meta name="twitter:title" content={fullTitle} {...rh} />
      <meta name="twitter:description" content={desc} {...rh} />
      <meta name="twitter:image" content={ogImage} {...rh} />
      <meta name="twitter:image:alt" content="Trilogy Trading LLC — B2B Commodity Trading MENA" {...rh} />
    </Helmet>
  )
}
