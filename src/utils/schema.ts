import { AR_PREFIX, stripLocale } from './localePath' // relative: reached from vite.config via structuredData.ts
/**
 * Schema.org JSON-LD generator utilities
 * Optimized for AEO (Answer Engine Optimization) and GEO (Generative Engine Optimization).
 *
 * These generators produce dynamic schemas from runtime data, complementing the static
 * schemas in src/data/structuredData.ts. Use generateProductSchema() in product pages
 * to ensure schema reflects live PRODUCT_META data rather than hand-written snapshots.
 */

const BASE_URL = 'https://www.trilogytradingllc.com'

/**
 * JSON for a <script type="application/ld+json"> body. Plain JSON.stringify
 * leaves "<" as-is, and the prerender serializes script text verbatim into
 * static HTML, so a "</script>" inside a blog title or FAQ would close the
 * block there and run whatever follows. "\u003c" parses back to the same "<".
 */
export function toSafeJsonLd(value: unknown, space?: number): string {
  return JSON.stringify(value, null, space).replace(/</g, '\\u003c')
}

// ─── Product Schema ────────────────────────────────────────────────────────────

export interface ProductSchemaInput {
  id: string
  name: string
  description: string
  category: string
  /** Raw spec strings from ProductMeta.specs (e.g. "DAP 18-46-0") */
  specs?: string[]
  origin?: string[]
  incoterms?: string[]
  inspection?: string
  minOrder?: string
  leadTime?: string
  /** Image paths — absolute URLs or site-relative paths (e.g. "/fertilizers/1.webp") */
  images?: string[]
}

/**
 * Generates a Schema.org Product JSON-LD object from a ProductSchemaInput.
 * Suitable for direct injection via useEffect or dangerouslySetInnerHTML.
 *
 * @example
 * const meta = PRODUCT_META['fertilizers']
 * const cat  = PRODUCT_CATEGORIES.find(c => c.id === 'fertilizers')
 * injectSchema(generateProductSchema({ id: 'fertilizers', name: cat.title, ...meta }))
 */
export function generateProductSchema(product: ProductSchemaInput): Record<string, unknown> {
  const resolveImageUrl = (path: string) =>
    path.startsWith('http') ? path : `${BASE_URL}${path}`

  const additionalProperty = [
    ...(product.specs ?? []).map((spec) => ({
      '@type': 'PropertyValue',
      name: 'Specification',
      value: spec,
    })),
    ...(product.origin?.length
      ? [{ '@type': 'PropertyValue', name: 'Origins', value: product.origin.join(', ') }]
      : []),
    ...(product.incoterms?.length
      ? [{ '@type': 'PropertyValue', name: 'Incoterms', value: product.incoterms.join(', ') }]
      : []),
    ...(product.inspection
      ? [{ '@type': 'PropertyValue', name: 'Inspection', value: product.inspection }]
      : []),
    ...(product.minOrder
      ? [{ '@type': 'PropertyValue', name: 'Minimum Order', value: product.minOrder }]
      : []),
    ...(product.leadTime
      ? [{ '@type': 'PropertyValue', name: 'Lead Time', value: product.leadTime }]
      : []),
  ]

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${BASE_URL}/products/${product.id}#product`,
    name: product.name,
    description: product.description,
    category: product.category,
    url: `${BASE_URL}/products/${product.id}`,
    ...(product.images?.length
      ? { image: product.images.map(resolveImageUrl) }
      : {}),
    brand: {
      '@type': 'Brand',
      name: 'Trilogy Trading LLC',
    },
    offers: {
      '@type': 'Offer',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': `${BASE_URL}/#organization` },
      description: product.minOrder
        ? `Minimum order: ${product.minOrder}. Price on request — contact for quote.`
        : 'Price on request — contact for quote.',
      priceSpecification: {
        '@type': 'PriceSpecification',
        priceCurrency: 'USD',
        description: 'Price on request (B2B). Contact for quotation.',
      },
    },
    additionalProperty,
  }
}

// ─── Breadcrumb Schema ─────────────────────────────────────────────────────────

export interface BreadcrumbItem {
  name: string
  /** Absolute URL for the breadcrumb item */
  url: string
}

/**
 * Generates a Schema.org BreadcrumbList JSON-LD object.
 * Items are automatically numbered starting at position 1.
 */
export function generateBreadcrumbSchema(
  items: BreadcrumbItem[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

// ─── Route → Breadcrumb Map ────────────────────────────────────────────────────

// Names paired with the site-relative path they point at. The absolute URL is
// built per call, because it has to carry the /ar prefix on Arabic routes —
// breadcrumbs used to claim the English URL on every Arabic page, contradicting
// that page's own canonical.
const HOME_PATH = '/'
const PRODUCTS_PATH = '/products'

const PRODUCT_LABEL_MAP: Record<string, string> = {
  fertilizers:  'Fertilizers',
  metals:       'Metals & Steel',
  energy:       'Energy Products',
  srf:          'Solid Recovered Fuel (SRF)',
  sulphur:      'Sulphur',
  silica:       'Silica Sand',
  pozzolana:    'Natural Pozzolana',
  'rock-phosphate': 'Rock Phosphate',
}

/** [name, site-relative path] — resolved to absolute URLs by withLocale(). */
type Crumb = readonly [string, string]

const HOME_CRUMB: Crumb = ['Home', HOME_PATH]
const PRODUCTS_CRUMB: Crumb = ['Products', PRODUCTS_PATH]

const STATIC_BREADCRUMBS: Record<string, readonly Crumb[]> = {
  '/':          [HOME_CRUMB],
  '/products':  [HOME_CRUMB, PRODUCTS_CRUMB],
  '/services':  [HOME_CRUMB, ['Services',  '/services']],
  '/markets':   [HOME_CRUMB, ['Markets',   '/markets']],
  '/about':     [HOME_CRUMB, ['About',     '/about']],
  '/contact':   [HOME_CRUMB, ['Contact',   '/contact']],
  '/blog':      [HOME_CRUMB, ['Blog',      '/blog']],
  // Previously absent, so these shipped with no BreadcrumbList at all.
  '/prices':    [HOME_CRUMB, ['Commodity Prices', '/prices']],
  '/projects':  [HOME_CRUMB, ['Projects',         '/projects']],
  // The commercial landing pages. Parented under Products so the crumb trail
  // states the relationship the internal links now also express.
  '/buy-urea-jordan':           [HOME_CRUMB, PRODUCTS_CRUMB, ['Buy Urea 46%N',                  '/buy-urea-jordan']],
  '/dap-fertilizer-supplier':   [HOME_CRUMB, PRODUCTS_CRUMB, ['DAP 18-46-0 Supply',             '/dap-fertilizer-supplier']],
  '/steel-rebar-supplier-mena': [HOME_CRUMB, PRODUCTS_CRUMB, ['Steel Rebar Supply',             '/steel-rebar-supplier-mena']],
  '/hdpe-supplier-mena':        [HOME_CRUMB, PRODUCTS_CRUMB, ['HDPE Pellets Supply',            '/hdpe-supplier-mena']],
  '/jordan-pozzolana-egypt':    [HOME_CRUMB, PRODUCTS_CRUMB, ['Jordanian Pozzolana for Egypt',  '/jordan-pozzolana-egypt']],
  '/commodity-broker-jordan':   [HOME_CRUMB, ['Commodity Broker, Amman', '/commodity-broker-jordan']],
}

/** Site-relative crumbs → absolute URLs on the locale the page is actually served at. */
function withLocale(crumbs: readonly Crumb[], prefix: string): BreadcrumbItem[] {
  return crumbs.map(([name, path]) => ({
    name,
    url: path === '/' ? `${BASE_URL}${prefix || '/'}` : `${BASE_URL}${prefix}${path}`,
  }))
}

/**
 * Returns breadcrumb items for any route, including dynamic /products/:id paths.
 * Returns null for routes that cannot be mapped (e.g. 404).
 */
export function getBreadcrumbsForPath(rawPathname: string): BreadcrumbItem[] | null {
  // A trailing slash used to leave an empty slug, emitting a nameless breadcrumb into JSON-LD.
  const trimmed = rawPathname.length > 1 ? rawPathname.replace(/\/+$/, '') : rawPathname
  // Arabic routes carry an /ar prefix that no breadcrumb entry knows about.
  const pathname = stripLocale(trimmed)
  // ...but the emitted URLs must keep it, or an Arabic page's breadcrumbs point
  // at the English version of every step in the trail.
  const prefix = trimmed === pathname ? '' : AR_PREFIX

  if (STATIC_BREADCRUMBS[pathname]) return withLocale(STATIC_BREADCRUMBS[pathname], prefix)

  if (pathname.startsWith('/products/')) {
    const slug = pathname.replace('/products/', '')
    const label = PRODUCT_LABEL_MAP[slug]
      ?? (slug.charAt(0).toUpperCase() + slug.slice(1))
    return withLocale([HOME_CRUMB, PRODUCTS_CRUMB, [label, pathname]], prefix)
  }

  if (pathname.startsWith('/blog/')) {
    const slug = pathname.replace('/blog/', '')
    // Use slug as label (readable fallback; real title resolved at runtime)
    const label = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    return withLocale([HOME_CRUMB, ['Blog', '/blog'], [label, pathname]], prefix)
  }

  return null
}

// ─── Article Schema ───────────────────────────────────────────────────────────

export interface ArticleSchemaInput {
  slug: string
  title: string
  excerpt: string
  tags: string[]
  publishedAt: Date
  /** Defaults to publishedAt when omitted */
  dateModified?: Date
  category: string
  authorName?: string
  authorTitle?: string
}

/**
 * Generates a Schema.org BlogPosting JSON-LD object for a blog article.
 * Helps Google understand article content; also read by AI crawlers (Perplexity, ChatGPT).
 */
export function generateArticleSchema(article: ArticleSchemaInput): Record<string, unknown> {
  const url = `${BASE_URL}/blog/${article.slug}`
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: article.title,
    description: article.excerpt,
    url,
    datePublished: article.publishedAt.toISOString(),
    dateModified: (article.dateModified ?? article.publishedAt).toISOString(),
    keywords: article.tags.join(', '),
    articleSection: article.category,
    inLanguage: 'en',
    author: {
      '@type': 'Person',
      name: article.authorName ?? 'Trilogy Trading Editorial Team',
      jobTitle: article.authorTitle ?? 'Market Intelligence, Trilogy Trading LLC',
      worksFor: {
        '@id': `${BASE_URL}/#organization`,
      },
      url: `${BASE_URL}/about`,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: 'Trilogy Supplies Commercial Agencies Trading LLC',
      url: BASE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/favicon.svg`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    isPartOf: {
      '@type': 'Blog',
      '@id': `${BASE_URL}/blog#blog`,
      name: 'Trilogy Market Intelligence',
      url: `${BASE_URL}/blog`,
    },
  }
}
