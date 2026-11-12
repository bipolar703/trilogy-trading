/**
 * Prerender static routes to plain HTML so AI crawlers and search engines
 * can read page content without executing JavaScript.
 *
 * Runs after `vite build` (via the `postbuild` npm script). Starts `vite preview`,
 * visits each route with a headless Chromium browser (Playwright, already a devDep),
 * waits for React to render, captures the DOM, and writes each route as
 * `dist/<route>/index.html`. Firebase Hosting serves directory index files before
 * falling through to the SPA rewrite, so prerendered files are served directly.
 *
 * /blog and every /blog/<slug> are prerendered from a Firestore REST fetch injected
 * as window.__PRERENDER_BLOG_POSTS__ (the client SDK is App-Check gated and unusable
 * in headless Chrome). /blog/admin is skipped — it depends on runtime auth state.
 */

import { chromium } from '@playwright/test'
import { spawn } from 'node:child_process'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { hasArabicVersion } from '../src/utils/localePath'
import { ALL_DATASHEETS } from '../src/data/datasheets'

const PORT = 4173
const BASE = `http://localhost:${PORT}`
// The origin the canonical tags claim. BASE is the local preview server the
// snapshots are taken from; these are not interchangeable.
const PROD_ORIGIN = 'https://www.trilogytradingllc.com'
// Routes whose canonical never settled — collected so the build can fail loudly
// instead of shipping a page that points at the homepage.
const canonicalStalls: string[] = []
const DIST = path.resolve(process.cwd(), 'dist')
const ENV_FILE = path.join(DIST, '..', '.env.local')

interface FaqPair { q: string; a: string }

interface PrerenderPost {
  id: string
  slug: string
  title: string
  excerpt: string
  body: string
  titleAr?: string
  excerptAr?: string
  bodyAr?: string
  // AEO fields. These are the passages answer engines quote, so they must reach
  // the static HTML — a client-only render leaves them invisible to crawlers.
  metaDescription?: string
  answer?: string
  answerAr?: string
  faq?: FaqPair[]
  faqAr?: FaqPair[]
  author?: string
  authorTitle?: string
  category: string
  tags: string[]
  publishedAt: string // ISO — Date not JSON-serializable
  readTime: number
  featured: boolean
  imageUrl?: string
}

async function readEnvFile(filePath: string): Promise<Record<string, string>> {
  let raw: string
  try { raw = await fs.readFile(filePath, 'utf8') } catch { return {} }
  const out: Record<string, string> = {}
  for (const line of raw.split(/\r?\n/)) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const eq = t.indexOf('=')
    if (eq === -1) continue
    const key = t.slice(0, eq).trim()
    let val = t.slice(eq + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'")))
      val = val.slice(1, -1)
    if (key) out[key] = val
  }
  return out
}

/**
 * Unwrap Firestore REST's arrayValue -> mapValue -> fields nesting into {q,a} pairs.
 * Returns undefined rather than [] so the field is omitted from the injected JSON.
 */
function faqPairs(field: unknown): FaqPair[] | undefined {
  const values = (field as { arrayValue?: { values?: unknown[] } })?.arrayValue?.values
  if (!Array.isArray(values)) return undefined
  const pairs = values.flatMap((v) => {
    const fields = (v as { mapValue?: { fields?: Record<string, { stringValue?: string }> } })?.mapValue?.fields
    const q = fields?.q?.stringValue
    const a = fields?.a?.stringValue
    return typeof q === 'string' && typeof a === 'string' ? [{ q, a }] : []
  })
  return pairs.length > 0 ? pairs : undefined
}

async function fetchBlogPosts(projectId: string, apiKey: string): Promise<PrerenderPost[]> {
  const url =
    `https://firestore.googleapis.com/v1/projects/${projectId}` +
    `/databases/(default)/documents/blogPosts?key=${apiKey}&pageSize=100`
  try {
    const res = await fetch(url)
    if (!res.ok) return []
    const data = await res.json() as { documents?: Array<{ name: string; fields?: Record<string, Record<string, unknown>> }> }
    return (data.documents ?? [])
      .map((doc) => {
        const f = doc.fields ?? {}
        const str = (k: string) => (f[k] as { stringValue?: string })?.stringValue ?? ''
        const opt = (k: string) => str(k) || undefined
        const id = doc.name.split('/').pop() ?? ''
        return {
          id,
          slug: str('slug'),
          title: str('title'),
          excerpt: str('excerpt'),
          body: str('body'),
          titleAr: opt('titleAr'),
          excerptAr: opt('excerptAr'),
          bodyAr: opt('bodyAr'),
          metaDescription: opt('metaDescription'),
          answer: opt('answer'),
          answerAr: opt('answerAr'),
          faq: faqPairs(f.faq),
          faqAr: faqPairs(f.faqAr),
          author: opt('author'),
          authorTitle: opt('authorTitle'),
          category: str('category') || 'market-insights',
          tags: ((f.tags as { arrayValue?: { values?: Array<{ stringValue?: string }> } })?.arrayValue?.values ?? [])
            .map((v) => v.stringValue ?? ''),
          publishedAt: (f.publishedAt as { timestampValue?: string })?.timestampValue ?? new Date().toISOString(),
          readTime: Number((f.readTime as { integerValue?: string; doubleValue?: number })?.integerValue ?? (f.readTime as { doubleValue?: number })?.doubleValue ?? 5),
          featured: Boolean((f.featured as { booleanValue?: boolean })?.booleanValue),
          imageUrl: str('imageUrl') || undefined,
        } satisfies PrerenderPost
      })
      .filter((p) => p.slug)
  } catch {
    return []
  }
}

/** Static routes to prerender. Order doesn't matter. */
const ROUTES = [
  '/',
  '/products',
  '/products/fertilizers',
  '/products/metals',
  '/products/energy',
  '/products/srf',
  '/products/sulphur',
  '/products/silica',
  '/products/pozzolana',
  '/products/rock-phosphate',
  '/services',
  '/projects',
  '/markets',
  '/about',
  '/contact',
  '/blog',
  '/prices',
  '/buy-urea-jordan',
  '/steel-rebar-supplier-mena',
  '/dap-fertilizer-supplier',
  '/hdpe-supplier-mena',
  '/commodity-broker-jordan',
  '/jordan-pozzolana-egypt',
]

async function waitForServer(url: string, retries = 30): Promise<void> {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(2000) })
      if (res.ok || res.status === 404) return
    } catch {}
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error(`[prerender] Preview server at ${url} did not start within 15 s`)
}

async function main(): Promise<void> {
  // Allow CI/CD environments that don't have Playwright browsers to skip prerendering.
  // Set SKIP_PRERENDER=1 in Vercel (or any other host) build environment variables.
  if (process.env.SKIP_PRERENDER === '1') {
    console.log('[prerender] SKIP_PRERENDER=1 — skipping prerender step')
    return
  }

  // Fetch blog posts from Firestore REST API so /blog can be prerendered with real content.
  // REST API bypasses App Check (which requires reCAPTCHA, unusable in headless Chrome).
  const fileEnv = await readEnvFile(ENV_FILE)
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID ?? fileEnv.VITE_FIREBASE_PROJECT_ID
  const apiKey = process.env.VITE_FIREBASE_API_KEY ?? fileEnv.VITE_FIREBASE_API_KEY
  let blogPosts: PrerenderPost[] = []
  if (projectId && apiKey) {
    blogPosts = await fetchBlogPosts(projectId, apiKey)
    console.log(`[prerender] Fetched ${blogPosts.length} blog post(s) for /blog prerender`)
  } else {
    console.warn('[prerender] Firebase env vars missing — /blog will prerender without posts')
  }

  // Spawn vite's JS entry with the current Node binary (process.execPath) rather
  // than `npx`. On Windows, Node 18.20.2+/20.12.2+ refuses to spawn `.cmd` shims
  // (like npx.cmd) without `shell: true` (EINVAL), and using a shell wrapper
  // orphans the child vite process on kill(). Invoking node → vite.js directly
  // avoids both: no .cmd, no shell, and kill() terminates the process cleanly.
  const viteBin = path.resolve(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js')
  const server = spawn(process.execPath, [viteBin, 'preview', '--port', String(PORT)], {
    stdio: 'pipe',
    shell: false,
  })

  server.stderr?.on('data', (d) => process.stderr.write(d))

  try {
    await waitForServer(BASE)
    console.log('[prerender] Preview server ready')

    const browser = await chromium.launch()
    const context = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (compatible; Prerenderer/1.0; +https://www.trilogytradingllc.com)',
    })

    // Signal to React components that we are in prerender mode so they skip
    // side-effects that would corrupt the snapshot (carousel advance, #lcp-bg
    // fade-out). Must run before any page JS executes.
    await context.addInitScript(() => {
      (window as unknown as Record<string, unknown>).__IS_PRERENDERING__ = true
    })

    // Inject blog posts before every page load so Blog.tsx can read them from
    // window.__PRERENDER_BLOG_POSTS__ and skip the App-Check-gated Firestore call.
    if (blogPosts.length > 0) {
      await context.addInitScript((posts) => {
        (window as unknown as Record<string, unknown>).__PRERENDER_BLOG_POSTS__ = posts
      }, blogPosts)
    }

    // Expand ROUTES with individual blog post slugs fetched from Firestore
    const englishRoutes = [...ROUTES]
    for (const post of blogPosts) {
      if (post.slug) englishRoutes.push(`/blog/${post.slug}`)
    }

    // Capture an Arabic snapshot of every public route as well. Without these the
    // /ar URLs that hreflang advertises would serve the empty SPA shell to a
    // crawler, which is the same as not having an Arabic site at all.
    const allRoutes = [
      ...englishRoutes,
      ...englishRoutes
        .filter(hasArabicVersion)
        .map((r) => (r === '/' ? '/ar' : `/ar${r}`)),
    ]

    const page = await context.newPage()

    // Suppress console noise from Firebase / analytics SDK calls
    page.on('console', () => {})
    page.on('pageerror', () => {})

    for (const route of allRoutes) {
      const url = `${BASE}${route}`
      try {
        await page.goto(url, { waitUntil: 'load', timeout: 20_000 })

        // Wait for React to mount at least one child inside #root
        await page.waitForSelector('#root > *', { timeout: 8_000 }).catch(() => {})

        if (route.startsWith('/blog')) {
          // Wait for loading spinner to disappear — signals posts (or error) rendered
          await page.waitForSelector('.animate-spin', { state: 'detached', timeout: 12_000 }).catch(() => {})
        }

        // Brief settle — lets Framer Motion and i18n finish their first paint
        await page.waitForLoadState('networkidle').catch(() => {});
        await new Promise((r) => setTimeout(r, 300));

        // Wait for react-helmet to have swapped in THIS route's canonical before
        // capturing. Without it the snapshot can keep index.html's defaults, and
        // a page that ships with the homepage canonical tells Google it is a
        // duplicate of the homepage — it deindexes itself. The race was
        // intermittent, which is worse than consistent: /products captured
        // correctly on one build and pointed at / on the next.
        // Match the Helmet-managed tag specifically. The static shell also ships a
        // canonical pointing at "/", and it sits first in <head>, so a bare
        // querySelector always returns the template's. inject-schemas drops the
        // static twin afterwards (dedupeHeadTags); at capture time both are present.
        const wantCanonical = `${PROD_ORIGIN}${route === '/' ? '/' : route}`
        await page
          .waitForFunction(
            (want) =>
              document
                .querySelector('link[rel="canonical"][data-rh="true"]')
                ?.getAttribute('href') === want,
            wantCanonical,
            { timeout: 8_000 },
          )
          .catch(() => {
            canonicalStalls.push(route)
            console.warn(`[prerender] ! ${route} — canonical never settled to ${wantCanonical}`)
          })

        const html = await page.content()

        // Root route → overwrite dist/index.html
        // Other routes → create dist/<route>/index.html
        const routeDir = route === '/' ? DIST : path.join(DIST, route)
        await fs.mkdir(routeDir, { recursive: true })
        const outFile = path.join(routeDir, 'index.html')
        await fs.writeFile(outFile, html, 'utf8')

        const rel = path.relative(DIST, outFile).replace(/\\/g, '/')
        console.log(`[prerender] ✓  ${route.padEnd(32)} → dist/${rel}`)
      } catch (err) {
        const criticalRoutes = ['/', '/products', '/about', '/contact', '/services'];
        if (criticalRoutes.includes(route)) {
          throw new Error(`[prerender] Critical route ${route} failed: ${(err as Error).message}`);
        }
        console.warn(`[prerender] ⚠  ${route} — skipped (${(err as Error).message})`);
      }
    }

    // Datasheet PDFs (ADR-0001): one A4 file per datasheet, printed from the
    // /datasheets/<id> route. page.pdf() renders with print media, so the
    // page's own Tailwind classes are what you see in the file. Any failure
    // is collected and fails the build below: a product page whose Download
    // button points at a missing file is worse than no build.
    const pdfDir = path.join(DIST, 'datasheets')
    await fs.mkdir(pdfDir, { recursive: true })
    const pdfFailures: string[] = []
    for (const ds of ALL_DATASHEETS) {
      const route = `/datasheets/${ds.id}`
      try {
        await page.goto(`${BASE}${route}`, { waitUntil: 'load', timeout: 20_000 })
        // Longer than the HTML loop's 8 s #root wait: this route is a lazy
        // chunk behind the SPA fallback, so it loads index.html, then the app,
        // then the page, before the marker can appear.
        await page.waitForSelector('[data-datasheet-ready]', { timeout: 10_000 })
        await page.waitForLoadState('networkidle').catch(() => {})
        const outFile = path.join(pdfDir, `${ds.id}.pdf`)
        await page.pdf({
          path: outFile,
          format: 'A4',
          printBackground: true,
          margin: { top: '12mm', right: '10mm', bottom: '12mm', left: '10mm' },
        })
        console.log(`[prerender] ✓  ${route.padEnd(32)} → dist/datasheets/${ds.id}.pdf`)
      } catch (err) {
        pdfFailures.push(`${ds.id} (${(err as Error).message.split('\n')[0]})`)
        console.warn(`[prerender] ✗  ${route} — PDF failed`)
      }
    }

    await browser.close()
    console.log(`[prerender] Done — ${allRoutes.length} routes processed, ${ALL_DATASHEETS.length - pdfFailures.length}/${ALL_DATASHEETS.length} datasheet PDFs`)

    if (pdfFailures.length) {
      throw new Error(`[prerender] ${pdfFailures.length} datasheet PDF(s) failed: ${pdfFailures.join('; ')}`)
    }

    // Fail the build rather than ship a page whose canonical points at the
    // homepage. A warning here would be read past; a non-zero exit cannot be.
    if (canonicalStalls.length) {
      throw new Error(
        `[prerender] ${canonicalStalls.length} route(s) captured before their canonical settled: ` +
        `${canonicalStalls.join(', ')}. Shipping these would tell Google they duplicate the homepage.`,
      )
    }
  } finally {
    server.kill()
  }
}

main().catch((err) => {
  console.error('[prerender] Fatal error:', err)
  process.exit(1)
})
