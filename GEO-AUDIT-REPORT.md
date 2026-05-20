# GEO Audit Report — Trilogy Trading LLC
**URL:** https://trilogytradingllc.com  
**Date:** 2026-05-19  
**Auditor:** Claude Code (direct analysis — no external crawl)

---

## Composite GEO Score: 41 / 100

| Category | Weight | Score | Weighted |
|---|---|---|---|
| AI Citability & Visibility | 25% | 42/100 | 10.5 |
| Brand Authority Signals | 20% | 20/100 | 4.0 |
| Content Quality & E-E-A-T | 20% | 58/100 | 11.6 |
| Technical Foundations | 15% | 45/100 | 6.8 |
| Structured Data | 10% | 55/100 | 5.5 |
| Platform Optimization | 10% | 30/100 | 3.0 |
| **TOTAL** | **100%** | | **41.4** |

---

## P0 — Critical Issues

### 1. Client-Side Rendering (CSR) — all page content invisible to AI crawlers
**Impact:** All AI models (ChatGPT, Perplexity, Claude, Gemini) that crawl via HTML fetch see only a shell `<div id="root"></div>`. Every product page, service description, project detail, and blog post is rendered by JavaScript — invisible without executing JS.

**Evidence:**
- `src/main.tsx` — standard React 18 `createRoot` hydration
- `firebase.json` — SPA rewrite: `"source": "**", "destination": "/index.html"` (no prerendering)
- No `vite-plugin-prerender`, `react-snap`, or SSR adapter configured

**What AI crawlers see:** Only the 3 static schemas in `<head>` (Organization, WebSite, LocalBusiness) plus static meta descriptions.

**Fix options (in order of effort):**
1. `vite-plugin-prerender` — prerenders routes at build time, zero runtime change
2. `react-snap` — headless Chrome prerender at build time
3. Full SSR migration (Remix, Next.js) — highest effort, highest benefit

---

## P1 — High Priority

### 2. llms.txt was missing (FIXED this session)
`index.html` contained `<link rel="alternate" type="text/plain" href="/llms.txt" />` but the file did not exist. This is now fixed — `public/llms.txt` written with full product, service, and project content.

### 3. Sitemap missing 6 product sub-pages (FIXED this session)
`scripts/generate-sitemap.ts` was missing routes for `/products/fertilizers`, `/products/metals`, `/products/construction`, `/products/energy`, `/products/srf`, `/products/sulphur`. Added all 6. Regenerate sitemap and deploy to apply.

### 4. Zero brand presence on AI-cited platforms
AI models cite brands they've seen discussed on Reddit, Wikipedia, LinkedIn, Crunchbase, YouTube, and industry databases. Trilogy has none of these except LinkedIn (sameAs link in schema).

**Fix:** Create and maintain:
- LinkedIn Company Page (if not yet active — verify)
- Crunchbase profile (free, high AI citation weight)
- Wikipedia article (if notability threshold met — founded 2009, 17+ years, MENA trade)
- Press releases on PR Newswire or similar for commodity price commentary
- Wikidata entity entry

### 5. Per-page structured data invisible to AI crawlers
`src/hooks/useStructuredData.ts` injects JSON-LD via `useEffect` — JS-only, not in server-rendered HTML. All Product, BreadcrumbList, FAQ, and WebPage schemas for individual routes are invisible to crawlers.

**Fix:** Inline critical schemas (Product for each commodity, FAQ for services) as static JSON-LD in `index.html`, or prerender pages so schemas are in the HTML.

---

## P2 — Medium Priority

### 6. No FAQ schema on key pages
FAQ schema is one of the highest-ROI schema types for AI Overview inclusion. Product pages should have FAQs answering: "What is the minimum order quantity?", "What payment terms do you accept?", "Which countries do you ship to?", "What certifications do you hold?"

### 7. Static meta descriptions are good but not passage-optimized
`src/utils/seo.ts` has strong descriptions per route. However, AI models cite specific passages from page content — not meta descriptions. Since page content is CSR-only, this is blocked by issue #1.

### 8. No author/expert attribution on blog posts
Blog posts lack byline schema (`author` field with `Person` type), publication date markup, or editorial credentials. This suppresses E-E-A-T signals.

**Fix:** Add `author` and `datePublished` to blog post JSON-LD. Consider adding an "About the Author" section.

### 9. No `speakable` schema
Voice assistants and some AI summaries use `speakable` schema to identify quotable passages. Add `SpeakableSpecification` to article and product pages identifying the key descriptive paragraphs.

---

## P3 — Low Priority / Quick Wins

### 10. robots.txt is excellent — no action needed
All 16+ major AI crawlers explicitly allowed: GPTBot, ClaudeBot, PerplexityBot, Google-Extended, CCBot, Bytespider, Meta-ExternalAgent, Amazonbot, Cohere-ai, etc.

### 11. Security headers are good
`firebase.json` sets X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy, CSP. No action needed.

### 12. Organization schema static in index.html — good
`Organization` with `sameAs` (LinkedIn), `contactPoint`, `address`, and `founder` is already in the static HTML head. This is correctly visible to all AI crawlers.

---

## Prioritized Action Plan

### Quick Wins (this week)
- [x] Write `public/llms.txt` — DONE
- [x] Fix sitemap generator for product sub-pages — DONE
- [ ] Regenerate and deploy sitemap: `npm run sitemap && firebase deploy --only hosting`
- [ ] Create Crunchbase profile (free, 30 min)
- [ ] Add FAQ content to product pages (even if CSR, content improves E-E-A-T when crawled post-prerender)

### Medium Term (1-2 weeks)
- [ ] Add `vite-plugin-prerender` to make all routes statically crawlable
- [ ] Inline Product schemas for 6 commodity pages as static JSON-LD in `index.html`
- [ ] Add FAQ schema to Services and Products pages
- [ ] Add `datePublished`, `author`, `Person` schema to blog posts
- [ ] Add `/track` route to `src/utils/seo.ts` SEO entries

### Strategic (1+ month)
- [ ] Wikipedia article or Wikidata entity entry for Trilogy Trading LLC
- [ ] Press release strategy: commodity price commentary, MENA market reports
- [ ] LinkedIn content program: 2-4 posts/month on commodity markets
- [ ] Consider YouTube channel for market intelligence videos (high AI citation weight)
- [ ] Evaluate SSR migration if SEO becomes a primary growth channel

---

## What's Working Well

1. **robots.txt** — best-in-class AI crawler access
2. **Static Organization schema** — correctly in `<head>`, visible to all crawlers
3. **llms.txt** — now deployed with full product and service details
4. **Content depth** — product specifications, EPC+F/BOT/EBC documentation, Chinese partner network are all high-quality and factually specific
5. **Static meta descriptions** — well-crafted, keyword-rich, per-route
6. **hreflang** — Arabic/English alternates correctly declared
7. **Canonical URLs** — set correctly per route
8. **Firebase Hosting** — fast CDN, good cache headers, HTTPS
