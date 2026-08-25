import { Helmet } from 'react-helmet-async'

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
const BASE_DESC = 'Trusted B2B commodity trading for MENA markets — fertilizers, metals, energy products, and construction materials.'
const BASE_URL = 'https://www.trilogytradingllc.com'
const BASE_IMAGE = `${BASE_URL}/hero/ship-side.webp`
const BASE_KEYWORDS = 'commodity trading, MENA, fertilizers, urea, DAP, metals, steel, construction materials, energy products, SRF, sulphur, Jordan, B2B trading, Incoterms 2020, letter of credit, trade finance'

export default function SEO({
  title,
  description,
  keywords,
  path = '',
  image,
  ogType = 'website',
  dateModified,
  authorUrl,
}: SEOProps) {
  const fullTitle = title
    ? `${title} | ${BRAND_SHORT}`
    : `${BASE_TITLE} — Trusted B2B Commodity Trading for MENA Markets`
  const desc = description || BASE_DESC
  const url = `${BASE_URL}${path}`
  const ogImage = image || BASE_IMAGE
  const metaKeywords = keywords || BASE_KEYWORDS

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <meta name="keywords" content={metaKeywords} />
      <link rel="canonical" href={url} />

      {/* ── GEO / Geographic meta ─────────────────────────────── */}
      <meta name="geo.region" content="JO-AM" />
      <meta name="geo.placename" content="Amman, Jordan" />
      <meta name="geo.position" content="31.9665;35.8695" />
      <meta name="ICBM" content="31.9665, 35.8695" />

      {/* ── Open Graph ────────────────────────────────────────── */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={ogType} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Trilogy Trading LLC — B2B Commodity Trading MENA" />
      <meta property="og:site_name" content={BASE_TITLE} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:locale:alternate" content="ar_JO" />

      {/* ── hreflang — EN / AR / ZH served at same URL via JS toggle ─ */}
      <link rel="alternate" hrefLang="en" href={url} />
      <link rel="alternate" hrefLang="ar" href={url} />
      <link rel="alternate" hrefLang="zh" href={url} />
      <link rel="alternate" hrefLang="x-default" href={url} />

      {/* ── Freshness & authorship signals ───────────────────── */}
      {dateModified && <meta property="article:modified_time" content={dateModified} />}
      {dateModified && <meta name="dateModified" content={dateModified} />}
      {authorUrl && <link rel="author" href={authorUrl} />}

      {/* ── Twitter / X Card ──────────────────────────────────── */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:image:alt" content="Trilogy Trading LLC — B2B Commodity Trading MENA" />
    </Helmet>
  )
}
