# GEO Technical SEO Audit — trilogytradingllc.com
Date: 2026-05-20
Auditor: GEO Technical Skill (Claude)

---

## Technical Score: 58/100 — Needs Work

## Score Breakdown

| Category | Score | Max | Status |
|---|---|---|---|
| Crawlability | 14 | 15 | Pass |
| Indexability | 5 | 12 | Fail |
| Security | 4 | 10 | Fail |
| URL Structure | 8 | 8 | Pass |
| Mobile Optimization | 8 | 10 | Pass |
| Core Web Vitals | 6 | 15 | Fail |
| Server-Side Rendering | 2 | 15 | Fail |
| Page Speed & Server | 11 | 15 | Pass |
| **Total** | **58** | **100** | **Needs Work** |

> Status: Pass = 80%+ of category max, Warn = 50–79%, Fail = <50%

---

## AI Crawler Access

| Crawler | User-Agent | Status | Notes |
|---|---|---|---|
| GPTBot | GPTBot | **Allowed** | via `User-agent: *` wildcard |
| Google-Extended | Google-Extended | **Allowed** | AI Overviews + Gemini training |
| Googlebot | Googlebot | **Allowed** | — |
| Bingbot | bingbot | **Allowed** | ChatGPT web search uses Bing index |
| PerplexityBot | PerplexityBot | **Allowed** | — |
| ClaudeBot | ClaudeBot | **Allowed** | — |
| Amazonbot | Amazonbot | **Allowed** | — |
| CCBot | CCBot | **Allowed** | Used by many AI training sets |
| FacebookExternalHit | FacebookExternalHit | **Allowed** | — |
| Bytespider | Bytespider | **Allowed** | — |
| Applebot-Extended | Applebot-Extended | **Allowed** | — |

All AI crawlers are allowed. However, **allowing crawlers is necessary but not sufficient** — if those crawlers fetch the page and find only `<div id="root"></div>`, they learn nothing. See SSR section.

---

## Critical Issues (fix immediately)

### CRIT-1: Entire site is client-side rendered — AI crawlers see no content

**Evidence:** Raw HTML body of every page:
```html
<body>
  <div id="root"></div>
</body>
```
The site is a Vite + React SPA. All content — headings, product descriptions, navigation links, company information — is injected by JavaScript at runtime. AI crawlers (GPTBot, PerplexityBot, ClaudeBot, etc.) do not execute JavaScript. They index an empty page.

**Impact:** Zero content indexed by AI platforms. Site cannot appear in ChatGPT, Perplexity, Gemini, or Claude citations regardless of content quality. Google's JS rendering queue also delays indexing by days to weeks.

**Fix options (pick one):**
1. **Next.js migration** — full SSR/SSG for React apps. Most complete solution.
2. **Prerender.io** — add a prerendering proxy layer in front of Hostinger. No code rewrite required. Serves pre-rendered HTML to crawlers, live JS to users. ~$14/month.
3. **Vite SSR** — use Vite's built-in SSR mode. More complex than Prerender but no new framework.
4. **Static export** — for mostly-static pages (About, Services, Products), use Vite's `vite build` with a static HTML generator for those routes.

---

### CRIT-2: No canonical tags — www and non-www both serve 200

**Evidence:**
```
https://www.trilogytradingllc.com → HTTP 200
https://trilogytradingllc.com    → HTTP 200 (no redirect)
```
No `<link rel="canonical">` exists in any page HTML. Search engines see two separate sites with identical content. Both compete against each other, splitting link equity and causing duplicate content penalties.

**Fix:** Choose one canonical domain (www or non-www — www is recommended since robots.txt is served there). Add:
1. 301 redirect: `https://trilogytradingllc.com/*` → `https://www.trilogytradingllc.com/*` (server config in Hostinger hPanel)
2. Add to every page's `<head>`: `<link rel="canonical" href="https://www.trilogytradingllc.com/[path]" />`
3. Update sitemap URLs from non-www to www (currently all 7 sitemap URLs use non-www)
4. Update robots.txt sitemap reference from `https://trilogytradingllc.com/sitemap.xml` to `https://www.trilogytradingllc.com/sitemap.xml`

---

### CRIT-3: No structured data (JSON-LD) on any page

**Evidence:** Raw HTML contains zero `<script type="application/ld+json">` blocks. No Organization, LocalBusiness, Product, or BreadcrumbList schema.

**Impact:** AI models use structured data to understand entity relationships, business type, and authority. Without it, the site is harder to correctly categorize and cite.

**Fix:** Add at minimum to the homepage (in raw HTML, not via JavaScript):
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Trilogy Supplies Commercial Agencies Trading LLC",
  "url": "https://www.trilogytradingllc.com",
  "description": "B2B commodity trading company connecting MENA buyers with global suppliers of fertilizers, metals, energy products, and construction materials.",
  "areaServed": "MENA",
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "Sales"
  }
}
</script>
```

---

## Warnings (fix this month)

### WARN-1: Missing security headers (HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy)

**Evidence — HTTP response headers:**
```
Present:   Content-Security-Policy: upgrade-insecure-requests  (too minimal)
Missing:   Strict-Transport-Security
Missing:   X-Content-Type-Options
Missing:   X-Frame-Options
Missing:   Referrer-Policy
Missing:   Permissions-Policy
```

`upgrade-insecure-requests` is not a real Content Security Policy — it only upgrades mixed HTTP references to HTTPS. It does not protect against XSS or injection attacks.

**Fix in Hostinger hPanel → .htaccess:**
```apache
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
Header always set X-Content-Type-Options "nosniff"
Header always set X-Frame-Options "SAMEORIGIN"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
```

---

### WARN-2: Sitemap missing `<lastmod>` dates on all 7 URLs

**Evidence:** Sitemap at `https://www.trilogytradingllc.com/sitemap.xml`:
```xml
<url>
  <loc>https://trilogytradingllc.com/products</loc>
  <changefreq>weekly</changefreq>
  <priority>0.9</priority>
  <!-- No <lastmod> -->
</url>
```
`lastmod` signals to crawlers when content was last updated, affecting crawl budget allocation. Google uses `lastmod` to prioritize re-crawls.

**Fix:** Add `<lastmod>` to each URL in the format `YYYY-MM-DD`. Update this whenever content changes.

---

### WARN-3: Missing og:image meta tag

**Evidence:** OG tags in raw HTML include title, description, type, and site_name — but no `og:image`. Sharing links on LinkedIn, WhatsApp, or Twitter will show no preview image, reducing click-through from social shares.

**Fix:** Add to `<head>`:
```html
<meta property="og:image" content="https://www.trilogytradingllc.com/og-image.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:image" content="https://www.trilogytradingllc.com/og-image.jpg" />
```

---

### WARN-4: No CDN detected — all assets served from single Hostinger origin

**Evidence:** No `CF-Ray`, `X-Cache`, or `X-Served-By` headers. Server is a single LiteSpeed origin in what appears to be a shared Hostinger environment.

**Impact:** Users in MENA (the target market) may experience higher latency if the server is in a US or EU datacenter. TTFB was 334ms from a local test — MENA users may see 600ms+.

**Fix:** Enable Cloudflare (free tier supports this — configure DNS through Cloudflare, point to Hostinger origin). This adds a global CDN, DDoS protection, and additional security headers.

---

### WARN-5: LCP likely poor due to client-side rendering

**Evidence:** The LCP element (hero heading or hero image) is JavaScript-rendered. On cold load:
1. Browser fetches 2,956-byte HTML shell
2. Browser parses and executes 8 JavaScript modules
3. React renders the DOM
4. LCP element appears

Total JS payload: ~1.1 MB uncompressed, ~330 KB compressed (Brotli). Even with fast execution this likely pushes LCP to 3–5s on mobile 4G, well above the 2.5s threshold.

**Fix:** Resolving CRIT-1 (SSR) automatically fixes LCP. As an interim measure, add `<link rel="preload">` for the hero image if it's a known static asset.

---

## Recommendations (optimize this quarter)

### REC-1: Implement hreflang for Arabic language support

The site loads Arabic fonts (Noto Sans Arabic, Cairo) and an i18n bundle, indicating multilingual content is planned or in progress. Without `hreflang` tags, Google cannot correctly match Arabic-language pages to Arabic-speaking users.

Once Arabic pages exist:
```html
<link rel="alternate" hreflang="en" href="https://www.trilogytradingllc.com/about" />
<link rel="alternate" hreflang="ar" href="https://www.trilogytradingllc.com/ar/about" />
<link rel="alternate" hreflang="x-default" href="https://www.trilogytradingllc.com/about" />
```

---

### REC-2: Implement IndexNow for faster Bing/ChatGPT indexing

Bing powers ChatGPT web search. IndexNow lets you notify Bing instantly when content changes, rather than waiting for Bing's crawl schedule.

**Implementation:**
1. Generate a key at `https://www.bing.com/indexnow`
2. Place the key file at `https://www.trilogytradingllc.com/{key}.txt`
3. Submit URLs via `https://api.indexnow.org/indexnow` when pages are updated

---

### REC-3: Add Product/Service schema markup

For a B2B commodity trading company, `Product`, `Service`, or `Offer` schema on the Products and Services pages would significantly improve AI model comprehension of what the company sells and at what scale.

---

### REC-4: Firebase bundle size (335 KB uncompressed, ~100 KB compressed)

The Firebase SDK bundle is the largest single asset. If only Auth and Firestore are used client-side, import only those sub-packages rather than the full SDK:
```js
// Instead of: import firebase from 'firebase/app'
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
```
Vite's tree-shaking should handle this, but verify the bundle includes only what's needed.

---

## Detailed Findings

### Category 1: Crawlability — 14/15

| Check | Score | Max | Finding |
|---|---|---|---|
| robots.txt valid and complete | 3 | 3 | Valid syntax, wildcard Allow, Sitemap referenced |
| AI crawlers allowed | 5 | 5 | All crawlers permitted via `User-agent: *` |
| XML sitemap present and valid | 2 | 3 | Valid XML, 7 URLs, correct format — missing `<lastmod>` on all |
| Crawl depth within 3 clicks | 2 | 2 | Flat 7-page site, all pages at depth 1 |
| No erroneous noindex | 2 | 2 | `<meta name="robots" content="index,follow">` ✓ |

**Note:** Sitemap URLs use non-www (`https://trilogytradingllc.com/...`) while the primary site serves on www. Minor inconsistency.

---

### Category 2: Indexability — 5/12

| Check | Score | Max | Finding |
|---|---|---|---|
| Canonical tags correct | 0 | 3 | No `<link rel="canonical">` on any page |
| No duplicate content | 0 | 3 | www and non-www both return HTTP 200 with identical content |
| Pagination handled | 2 | 2 | No pagination (flat 7-page site) |
| Hreflang correct | 1 | 2 | i18n/Arabic support in code but no hreflang tags yet |
| No index bloat | 2 | 2 | 7 pages in sitemap, no bloat |

---

### Category 3: Security — 4/10

| Check | Score | Max | Finding |
|---|---|---|---|
| HTTPS enforced with valid cert | 4 | 4 | HTTP→HTTPS 301, cert valid, LiteSpeed HTTPS ✓ |
| HSTS header present | 0 | 2 | Not present |
| X-Content-Type-Options | 0 | 1 | Not present |
| X-Frame-Options | 0 | 1 | Not present |
| Referrer-Policy | 0 | 1 | Not present |
| Content-Security-Policy | 0 | 1 | Present but `upgrade-insecure-requests` only — not a real policy |

**Server:** LiteSpeed on Hostinger. HTTP/3 (QUIC) is enabled via `alt-svc` header ✓.

---

### Category 4: URL Structure — 8/8

| Check | Score | Max | Finding |
|---|---|---|---|
| Clean, readable URLs | 2 | 2 | `/products`, `/services`, `/markets`, `/about`, `/contact`, `/track` ✓ |
| Logical hierarchy | 2 | 2 | Flat structure appropriate for site size ✓ |
| No redirect chains | 2 | 2 | Single 301 hop (HTTP→HTTPS) ✓ |
| Parameter handling | 2 | 2 | No URL parameters detected ✓ |

---

### Category 5: Mobile Optimization — 8/10

| Check | Score | Max | Finding |
|---|---|---|---|
| Viewport meta tag | 3 | 3 | `width=device-width, initial-scale=1.0` ✓ |
| Responsive layout | 2 | 3 | Cannot verify rendering — assumed responsive (Vite/React) |
| Tap targets | 1 | 2 | Cannot verify without rendering |
| Font sizes legible | 2 | 2 | Cannot verify without rendering — assumed adequate |

**Additional mobile signals:** `mobile-web-app-capable`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style` meta tags all present ✓. Web app manifest linked ✓.

---

### Category 6: Core Web Vitals — 6/15 (estimated)

| Metric | Score | Max | Assessment |
|---|---|---|---|
| LCP < 2.5s | 0 | 5 | Likely >4s — LCP element is JS-rendered, not in raw HTML |
| INP < 200ms | 3 | 5 | Unknown — React/Framer heavy, monitoring recommended |
| CLS < 0.1 | 3 | 5 | Unknown — 6 Google Font families without confirmed font-display strategy |

**TTFB:** 334ms ✓ (server responds fast — the problem is JS rendering time after that)

*Note: Scores are estimated from page characteristics. Real CrUX data from Google Search Console should be used to verify.*

---

### Category 7: Server-Side Rendering — 2/15

| Check | Score | Max | Finding |
|---|---|---|---|
| Main content in raw HTML | 0 | 8 | Body is `<div id="root"></div>` — zero content |
| Meta tags + structured data in raw HTML | 2 | 4 | Title, description, OG, Twitter card ✓ — but zero JSON-LD structured data |
| Internal links in raw HTML | 0 | 3 | All navigation is JavaScript-rendered |

**Raw HTML body (confirmed):**
```html
<body>
  <div id="root"></div>
</body>
```

**JS modules loaded:**
- `index-BkX1Rw6S.js` — main app bundle
- `react-vendor-RfG7tK7d.js` — React runtime
- `framer-yc6YeNBg.js` — Framer Motion animations
- `i18n-wsdHW3Bw.js` — internationalization
- `gemini-clfOGPsq.js` — Gemini AI integration
- `firebase-CE9_TQ-5.js` — Firebase SDK
- `emailjs-DfBlkqaH.js` — EmailJS

None of this executes for AI crawlers.

---

### Category 8: Page Speed & Server — 11/15

| Check | Score | Max | Finding |
|---|---|---|---|
| TTFB < 800ms | 3 | 3 | 334ms ✓ |
| Page weight < 2MB | 2 | 2 | ~330KB compressed total JS+CSS — well under limit |
| Images optimized | 1 | 3 | Cannot verify — no img tags in raw HTML; favicon is SVG ✓ |
| JS bundles < 200KB compressed | 1 | 2 | Bundles individually are code-split well; Firebase (335KB raw) and Gemini (282KB raw) are large — both compress to ~100KB each |
| Compression (gzip/brotli) | 2 | 2 | Brotli confirmed ✓ — `Content-Encoding: br` when Accept-Encoding sent |
| Cache headers on static resources | 2 | 2 | `Cache-Control: public, max-age=31536000` on all assets ✓ |
| CDN in use | 0 | 1 | No CDN headers detected — single Hostinger LiteSpeed origin |

**Bundle sizes (raw / brotli compressed):**
| Asset | Raw | Compressed |
|---|---|---|
| index.js | 161 KB | 48 KB |
| react-vendor.js | 163 KB | ~49 KB (est.) |
| firebase.js | 335 KB | ~100 KB (est.) |
| gemini.js | 282 KB | ~84 KB (est.) |
| framer.js | 129 KB | ~39 KB (est.) |
| i18n.js | 58 KB | ~17 KB (est.) |
| index.css | 130 KB | ~39 KB (est.) |
| emailjs.js | 4 KB | ~1 KB (est.) |
| **Total** | **~1.26 MB** | **~377 KB** |

---

## Priority Fix Order

| Priority | Issue | Category Impact | Effort |
|---|---|---|---|
| P0 | CRIT-1: Add SSR (Prerender.io is fastest path) | SSR +13pts, CWV +5pts | High |
| P0 | CRIT-2: Redirect non-www→www + add canonical tags | Indexability +6pts | Low |
| P0 | CRIT-3: Add JSON-LD Organization schema to homepage | SSR +2pts, GEO trust | Low |
| P1 | WARN-1: Add security headers via .htaccess | Security +6pts | Low |
| P1 | WARN-2: Add lastmod dates to sitemap | Crawlability +1pt | Low |
| P1 | WARN-3: Add og:image | Brand/social visibility | Low |
| P2 | WARN-4: Add Cloudflare CDN | Page Speed +1pt, MENA latency | Low |
| P2 | REC-1: hreflang when Arabic pages launch | Indexability +1pt | Medium |
| P3 | REC-2: Implement IndexNow | Bing/ChatGPT freshness | Low |
| P3 | REC-4: Audit Firebase bundle tree-shaking | Page Speed micro-opt | Medium |

---

*Audit generated by GEO Technical Skill. Re-run after SSR implementation to verify score improvement.*
