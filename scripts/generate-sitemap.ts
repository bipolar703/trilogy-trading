/**
 * Sitemap generator — runs at build time (via `npm run sitemap` or as a `prebuild` hook).
 *
 * Reads blog posts from Firestore via the REST API (no SDK, plain fetch) and emits
 * `public/sitemap.xml` containing both static routes and dynamic /blog/:slug entries.
 *
 * Falls back gracefully to a static-only sitemap when Firebase env vars are absent
 * or the REST request fails — the build should never break because the network is down.
 */

import { promises as fs } from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { hasArabicVersion } from '../src/utils/localePath'

const execFileAsync = promisify(execFile)

const BASE_URL = 'https://www.trilogytradingllc.com'
const PROJECT_ROOT = path.resolve(process.cwd())
const ENV_FILE = path.join(PROJECT_ROOT, '.env.local')
const OUTPUT_PATH = path.join(PROJECT_ROOT, 'public', 'sitemap.xml')

interface FirestoreField {
  stringValue?: string
  timestampValue?: string
}

interface FirestoreDocument {
  name: string
  fields?: Record<string, FirestoreField>
}

interface FirestoreListResponse {
  documents?: FirestoreDocument[]
}

interface BlogEntry {
  slug: string
  publishedAt: string // ISO date string
}

interface SitemapEntry {
  loc: string
  lastmod: string
  changefreq: string
  priority: string
}

/**
 * Parse a `KEY=VALUE` style env file. Comment lines (starting with `#`) and
 * blank lines are skipped. Quoted values are unwrapped. Missing file → {}.
 */
async function readEnvFile(filePath: string): Promise<Record<string, string>> {
  let raw: string
  try {
    raw = await fs.readFile(filePath, 'utf8')
  } catch {
    return {}
  }

  const result: Record<string, string> = {}
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    let value = trimmed.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (key) result[key] = value
  }
  return result
}

/**
 * Fetch published blog post slugs + publishedAt timestamps via the Firestore REST API.
 * Returns an empty array on any failure (logged) so the build proceeds with static-only.
 */
async function fetchBlogEntries(projectId: string, apiKey: string): Promise<BlogEntry[]> {
  const url =
    `https://firestore.googleapis.com/v1/projects/${projectId}` +
    `/databases/(default)/documents/blogPosts` +
    `?key=${apiKey}&pageSize=100`

  try {
    const res = await fetch(url)
    if (!res.ok) {
      const text = await res.text()
      console.warn(`[sitemap] Firestore REST returned ${res.status}: ${text}`)
      return []
    }
    const data = (await res.json()) as FirestoreListResponse
    const docs = data.documents ?? []
    const entries: BlogEntry[] = []
    for (const doc of docs) {
      const slug = doc.fields?.slug?.stringValue
      const publishedAt = doc.fields?.publishedAt?.timestampValue
      if (slug) {
        entries.push({
          slug,
          publishedAt: publishedAt ?? new Date().toISOString(),
        })
      }
    }
    return entries
  } catch (err) {
    console.warn('[sitemap] Failed to fetch Firestore blog posts:', err)
    return []
  }
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

/**
 * Real last-modified date for a route, taken from its source file's last git commit.
 * Stamping every route with today() on every build is a known freshness-signal
 * anti-pattern (dates change, content doesn't) — search/AI crawlers discount it.
 * Falls back to today() when git is unavailable (e.g. shallow clone, no .git dir)
 * so the build never breaks.
 */
async function getFileLastMod(relativeFilePath: string): Promise<string> {
  try {
    const { stdout } = await execFileAsync('git', [
      'log', '-1', '--format=%cd', '--date=short', '--', relativeFilePath,
    ])
    const date = stdout.trim()
    return date || todayIso()
  } catch {
    return todayIso()
  }
}

// Maps each static route to the source file whose commit history reflects real
// content changes to that route. /prices is intentionally excluded — its content
// is live commodity price data, not source-controlled, so today() is accurate there.
const ROUTE_SOURCE_FILE: Record<string, string> = {
  '/':                        'src/pages/Home.tsx',
  '/products':                'src/pages/Products.tsx',
  '/products/fertilizers':    'src/pages/ProductDetail.tsx',
  '/products/metals':         'src/pages/ProductDetail.tsx',
  '/products/energy':         'src/pages/ProductDetail.tsx',
  '/products/srf':            'src/pages/SRFProduct.tsx',
  '/products/sulphur':        'src/pages/ProductDetail.tsx',
  '/products/silica':         'src/pages/ProductDetail.tsx',
  '/products/pozzolana':      'src/pages/ProductDetail.tsx',
  '/products/rock-phosphate': 'src/pages/ProductDetail.tsx',
  '/services':                'src/pages/Services.tsx',
  '/projects':                'src/pages/Projects.tsx',
  '/markets':                 'src/pages/Markets.tsx',
  '/about':                   'src/pages/About.tsx',
  '/contact':                 'src/pages/Contact.tsx',
  '/blog':                    'src/pages/Blog.tsx',
  '/buy-urea-jordan':              'src/pages/landing/UreaJordan.tsx',
  '/steel-rebar-supplier-mena':    'src/pages/landing/SteelRebarMENA.tsx',
  '/dap-fertilizer-supplier':      'src/pages/landing/DAPFertilizerSupplier.tsx',
  '/hdpe-supplier-mena':           'src/pages/landing/HDPESupplierMENA.tsx',
  '/commodity-broker-jordan':      'src/pages/landing/CommodityBrokerJordan.tsx',
  '/jordan-pozzolana-egypt':       'src/pages/landing/JordanPozzolanaEgypt.tsx',
}

async function buildSitemapEntries(blogEntries: BlogEntry[]): Promise<SitemapEntry[]> {
  const staticDefault: { path: string; changefreq: string; priority: string }[] = [
    { path: '/',                       changefreq: 'daily',   priority: '1.0' },
    { path: '/products',               changefreq: 'monthly', priority: '0.8' },
    { path: '/products/fertilizers',   changefreq: 'monthly', priority: '0.8' },
    { path: '/products/metals',        changefreq: 'monthly', priority: '0.8' },
    { path: '/products/energy',        changefreq: 'monthly', priority: '0.7' },
    { path: '/products/srf',           changefreq: 'monthly', priority: '0.7' },
    { path: '/products/sulphur',       changefreq: 'monthly', priority: '0.7' },
    { path: '/products/silica',        changefreq: 'monthly', priority: '0.7' },
    { path: '/products/pozzolana',     changefreq: 'monthly', priority: '0.7' },
    { path: '/products/rock-phosphate', changefreq: 'monthly', priority: '0.7' },
    { path: '/services',               changefreq: 'monthly', priority: '0.8' },
    { path: '/projects',               changefreq: 'monthly', priority: '0.8' },
    { path: '/markets',                changefreq: 'monthly', priority: '0.7' },
    { path: '/prices',                 changefreq: 'daily',   priority: '0.8' },
    { path: '/about',                  changefreq: 'monthly', priority: '0.7' },
    { path: '/contact',                changefreq: 'monthly', priority: '0.7' },
    { path: '/blog',                   changefreq: 'weekly',  priority: '0.9' },
    { path: '/buy-urea-jordan',              changefreq: 'monthly', priority: '0.8' },
    { path: '/steel-rebar-supplier-mena',    changefreq: 'monthly', priority: '0.8' },
    { path: '/dap-fertilizer-supplier',      changefreq: 'monthly', priority: '0.8' },
    { path: '/hdpe-supplier-mena',           changefreq: 'monthly', priority: '0.8' },
    { path: '/commodity-broker-jordan',      changefreq: 'monthly', priority: '0.8' },
    { path: '/jordan-pozzolana-egypt',       changefreq: 'monthly', priority: '0.8' },
  ]

  const entries: SitemapEntry[] = await Promise.all(
    staticDefault.map(async (s) => ({
      loc: `${BASE_URL}${s.path}`,
      lastmod: s.path === '/prices'
        ? todayIso()
        : await getFileLastMod(ROUTE_SOURCE_FILE[s.path]),
      changefreq: s.changefreq,
      priority: s.priority,
    })),
  )

  for (const post of blogEntries) {
    entries.push({
      loc: `${BASE_URL}/blog/${post.slug}`,
      lastmod: post.publishedAt.slice(0, 10),
      changefreq: 'monthly',
      priority: '0.8',
    })
  }

  return entries
}

/** `/products` -> `/ar/products`, `/` -> `/ar`. Mirrors the expansion in prerender.ts. */
function arabicLoc(loc: string): string {
  const routePath = loc.slice(BASE_URL.length)
  return `${BASE_URL}${routePath === '/' ? '/ar' : `/ar${routePath}`}`
}

function renderSitemap(entries: SitemapEntry[]): string {
  const lines: string[] = []
  lines.push('<?xml version="1.0" encoding="UTF-8"?>')
  lines.push(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  )
  for (const e of entries) {
    const ar = arabicLoc(e.loc)
    // A translated route is prerendered in both locales, so both belong in the
    // sitemap, each declaring the other as its hreflang alternate. An English-only
    // route (a blog post) is listed once, with no alternates to claim.
    const translated = hasArabicVersion(e.loc.slice(BASE_URL.length))
    for (const loc of translated ? [e.loc, ar] : [e.loc]) {
      lines.push('  <url>')
      lines.push(`    <loc>${loc}</loc>`)
      if (translated) {
        lines.push(`    <xhtml:link rel="alternate" hreflang="en" href="${e.loc}"/>`)
        lines.push(`    <xhtml:link rel="alternate" hreflang="ar" href="${ar}"/>`)
        lines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${e.loc}"/>`)
      }
      lines.push(`    <lastmod>${e.lastmod}</lastmod>`)
      lines.push(`    <changefreq>${e.changefreq}</changefreq>`)
      lines.push(`    <priority>${e.priority}</priority>`)
      lines.push('  </url>')
    }
  }
  lines.push('</urlset>')
  lines.push('')
  return lines.join('\n')
}

async function main(): Promise<void> {
  const fileEnv = await readEnvFile(ENV_FILE)
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID ?? fileEnv.VITE_FIREBASE_PROJECT_ID
  const apiKey = process.env.VITE_FIREBASE_API_KEY ?? fileEnv.VITE_FIREBASE_API_KEY

  let blogEntries: BlogEntry[] = []
  if (!projectId || !apiKey) {
    console.warn(
      '[sitemap] VITE_FIREBASE_PROJECT_ID or VITE_FIREBASE_API_KEY not set — emitting static-only sitemap.',
    )
  } else {
    blogEntries = await fetchBlogEntries(projectId, apiKey)
  }

  const entries = await buildSitemapEntries(blogEntries)
  const xml = renderSitemap(entries)

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true })
  await fs.writeFile(OUTPUT_PATH, xml, 'utf8')

  console.log(
    `[sitemap] Wrote ${entries.length} URLs (${blogEntries.length} blog post${
      blogEntries.length === 1 ? '' : 's'
    }) to ${OUTPUT_PATH}`,
  )
}

main().catch((err) => {
  console.error('[sitemap] Fatal error:', err)
  process.exit(1)
})
