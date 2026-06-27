# GEO Audit Report: Trilogy Supplies Commercial Agencies Trading LLC

**Audit Date:** 2026-06-24
**URL:** https://www.trilogytradingllc.com
**Business Type:** B2B Agency / Services — commodity trading intermediary
**Pages Analyzed:** 18 (homepage, 7 product pages, about, contact, markets, prices, track, blog index, 6 blog posts, landing pages)

---

## Executive Summary

**Overall GEO Score: 32/100 — Critical**

Trilogy's website has a well-intentioned GEO infrastructure — robots.txt is exemplary, llms.txt exists, extensive schema is authored in code, and AI crawlers are explicitly welcomed. The fatal problem is delivery: the site is a pure client-side React SPA that serves every route as a JavaScript shell. AI crawlers (GPTBot, ClaudeBot, PerplexityBot) cannot execute JavaScript, so they receive a blank HTML document with no content, no metadata, and no schema for every page except the homepage. Combined with zero third-party brand presence (no Wikipedia, no Wikidata, no Crunchbase, no press mentions) and a critical founding date conflict that undermines factual trust, the site is largely invisible to AI systems despite having invested significantly in structured data authorship.

### Score Breakdown

| Category | Score | Weight | Weighted Score |
|---|---|---|---|
| AI Citability | 34/100 | 25% | 8.5 |
| Brand Authority | 15/100 | 20% | 3.0 |
| Content E-E-A-T | 38/100 | 20% | 7.6 |
| Technical GEO | 34/100 | 15% | 5.1 |
| Schema & Structured Data | 41/100 | 10% | 4.1 |
| Platform Optimization | 38/100 | 10% | 3.8 |
| **Overall GEO Score** | | | **32/100 — Critical** |

---

## Critical Issues (Fix Immediately)

### C1 — Pure CSR SPA: AI crawlers receive no content on any page
**Affected pages:** All routes except `/` (homepage)
**Impact:** GPTBot, ClaudeBot, and PerplexityBot crawl raw HTML before JavaScript executes. For every route other than the homepage, they receive the root `index.html` shell with no page content, no headings, no body text, and no page-specific schema. Product pages, the About page, blog posts, and all landing pages are effectively empty to AI systems.

The site already pre-renders per-route HTML files in `dist/` (e.g., `dist/products/fertilizers/index.html`) but these are identical copies of `index.html` — they contain the homepage schemas in `<head>` but no route-specific content.

**Fix:** Use the existing Vite pre-render pipeline to inject route-specific content and schemas at build time. The schema infrastructure already exists in `src/data/structuredData.ts` — it simply needs to run at build time rather than at browser runtime.

---

### C2 — 25+ schemas authored but JS-injected: invisible to all AI crawlers
**Files:** `src/data/structuredData.ts`, `src/hooks/useStructuredData.ts`
**Impact:** 7 Product schemas, 9 FAQPage schemas, 8 BreadcrumbList schemas, 8 WebPage/speakable schemas, and a Service OfferCatalog — all injected via `useEffect` after React hydration. The `structuredData.ts` file itself documents this problem in its header. None of these schemas is visible to GPTBot, ClaudeBot, or PerplexityBot. The FAQPage schemas contain 15+ high-intent Q&A pairs that are prime citation targets — they currently reach zero AI systems.

**Fix:**
1. **Zero-tooling fix (today):** Add the homepage FAQPage schema directly to `index.html` as a fourth static `<script type="application/ld+json">` block after the LocalBusiness schema at line 197.
2. **Build-time fix (this week):** Write a post-build Node.js script that reads `pageSchemas[route]` from `structuredData.ts` and injects them as static `<script>` tags into each `dist/[route]/index.html` file. Makes all 25+ schemas visible to AI crawlers with no architectural change to the React app.

---

### C3 — About page returns error boundary to all crawlers
**File:** `src/pages/About.tsx`
**Impact:** The About page — containing company history, leadership credentials, milestones, and trust signals — throws an error boundary for crawlers that cannot execute JavaScript. This is the highest-value E-E-A-T page on the site and it is completely broken for AI indexing.

**Fix:** Debug the About page error boundary trigger. Add static fallback content in the pre-rendered HTML — at minimum, the company founding story, key milestones, and ISO certification as static HTML that renders before React boots.

---

### C4 — Founding date conflict across five sources
**Impact:** The company founding date appears as both 2009 and 2014:

| Source | Value |
|---|---|
| `index.html` static Organization schema | 2009 |
| `public/llms.txt` | 2009 |
| `index.html` meta description | 2009 |
| `src/data/structuredData.ts` line 46 | 2014 |
| `src/pages/About.tsx` milestone array + badge | 2014 |
| `src/pages/Home.tsx` SEO component | 2014 |

AI models encountering conflicting facts will hedge, omit the claim, or reduce entity confidence scores. This is specifically the type of inconsistency that causes ChatGPT and Perplexity to add "reportedly" qualifiers or skip the company in citation.

**Fix:** Verify against the Jordan Commercial Registry. Update all six locations to the single verified year.

---

### C5 — Zero third-party brand presence: entity unrecognizable to AI knowledge graphs
**Impact:** AI models resolve company identity through cross-platform entity anchors. Trilogy has:
- No Wikipedia article
- No Wikidata entity (QID)
- No Crunchbase profile
- No press coverage from any outlet
- No trade association directory listings
- One `sameAs` link (LinkedIn, with a potentially mismatched URL slug)

Without at least 2-3 corroborating third-party sources, ChatGPT, Gemini, and Perplexity treat "Trilogy Supplies Commercial Agencies Trading LLC" as an unknown string. The company cannot appear in AI-generated answers to queries like "Who are the top B2B fertilizer suppliers in MENA?" because no AI model has a resolved entity record for Trilogy.

The `sameAs` array in `structuredData.ts` has 6 commented-out placeholders (Wikidata, Wikipedia, Crunchbase, Facebook, Twitter/X, YouTube) — the profiles do not exist yet.

---

## High Priority Issues

### H1 — sameAs LinkedIn URL is malformed
**File:** `src/data/structuredData.ts` line 95; `index.html` line 136
**Current value:** `https://www.linkedin.com/company/trilogy-trading-llc`
**Issue:** The slug `trilogy-trading-llc` may not match the actual company page slug. A sameAs URL that resolves to a 404 or wrong company provides zero entity linking benefit.
**Fix:** Verify the canonical LinkedIn URL, update both files.

---

### H2 — All blog content is anonymous, undated, and citation-free
**Files:** `src/pages/BlogPost.tsx`, blog data files
**Impact:** 6 blog posts attributed to "Editorial Team" with no credentials. All appear published on the same date. Zero external hyperlinks in any post — a signal of auto-generated content. A blog post on fertilizer markets that cites no price indexes, no FAO data, and no trade publications cannot be cited by AI systems as a credible source.
**Fix:** Add named author attribution with credentials. Add distinct `datePublished` and `dateModified`. Add 3-5 outbound citations per article to authoritative sources (USGS, FAO, World Bank commodity indexes, Jordan Department of Statistics).

---

### H3 — No on-page FAQ prose — FAQs exist only as invisible schema
**Impact:** 15+ high-value Q&A pairs exist in FAQPage schemas but are (a) JS-injected and (b) not rendered as visible text on any page. When schema is invisible and no FAQ prose exists, every FAQ signal is zero for AI systems.
**Fix:** Add a visible "Frequently Asked Questions" section to each product page and the homepage with 4-6 Q&A blocks rendered as static HTML.

---

### H4 — No Google Business Profile (GBP)
**Impact:** GBP is Google's strongest entity confirmation signal for regional businesses. Without a verified GBP, Gemini cannot surface a Knowledge Panel for Trilogy company name queries. The `localBusinessSchema` in `index.html` already has correct NAP data — GBP verification is the missing step.
**Fix:** Register at business.google.com using `info@trilogytradingllc.com`. Verify by postcard to Wasfi Al Tal Street, Amman. ETA: 5-10 business days.

---

### H5 — Sitemap missing 8+ URLs
**File:** `public/sitemap.xml`
**Missing:** `/prices`, `/track`, all landing pages, `/blog` index
**Fix:** Regenerate sitemap to include all public routes from `src/App.tsx`.

---

### H6 — Statistics unsourced and conflict with site data layer
**Impact:** Claims like "93% client satisfaction" and "478+ projects" appear in schema and copy with no corroboration. These conflict with `siteData.ts` which shows "50+ Transactions Closed" and "20 Countries." AI models will not cite inconsistent, unsourced statistics.
**Fix:** Source the statistics or align all copy and schema to verified figures in `siteData.ts`.

---

## Medium Priority Issues

### M1 — dateModified is 2025-01-15 across all pages (17+ months old)
Perplexity and AI freshness signals discount pages not updated within ~12 months. Update on each quarterly review.

### M2 — llms.txt lacks page-level guidance and freshness signal
Add `last-updated: 2026-06-24`. Add "Recent Transactions" section with a dated entry. Add `## Pages` section linking each product URL with a one-line description.

### M3 — priceRange conflict between static and dynamic schemas
`index.html` says `"$$"`, `structuredData.ts` says `"$$$$"`. Update `index.html` to `"$$$$"` to match the premium B2B positioning.

### M4 — Content density below AI citation threshold on product pages
Add one 200-word "Market Context" paragraph per product page — a self-contained, citable passage covering supply chain dynamics and Trilogy sourcing approach.

### M5 — No trade association or chamber directory presence
Jordan Chamber of Commerce, GTPA, and ICC publish crawlable member directories. A listing converts Trilogy from "unknown company" to "registered member of [institution]" in AI knowledge graphs.

---

## Low Priority Issues

### L1 — No Bing Webmaster Tools verification
Add `<meta name="msvalidate.01">` to `index.html`. Submit sitemap. Set up IndexNow key file in `public/`.

### L2 — speakable selectors reference non-static DOM elements
CSS selectors like `.hero-headline` reference React component classes that render post-hydration. Add `data-speakable` attributes to static elements in pre-rendered HTML.

### L3 — No structured About page content visible to crawlers
Company history, SOE partnerships, ISO 9001:2015 certification, and expertise are in llms.txt but absent from any crawlable page HTML (and the About page throws an error boundary — see C3).

---

## Category Deep Dives

### AI Citability — 34/100

The site's highest-citability content is in `public/llms.txt` — specific product grades (Urea 46%N, DAP 18-46-0, EN 15359 SRF with NCV 17.1 MJ/kg, chlorine 0.11%), Incoterms options, and inspection body names. This is the only page AI crawlers can reliably read with full context.

Product pages would score well if crawlable — the FAQPage schemas are well-written with specific, verifiable answers. The delivery failure (JS injection) keeps them from contributing.

Blog posts lack external citations, named authorship, and original data. The homepage hero copy ("Trusted B2B Commodity Trading") is marketing language AI systems will not quote. No page has question-format H2/H3 headings matching buyer search queries.

**+20 points available:** Making FAQPage schemas static (immediately) + one data-driven blog post per quarter.

---

### Brand Authority — 15/100

A B2B commodity trading company with clients including Chinese SOEs (CSCEC, PowerChina, SINOPEC Engineering — per llms.txt) should have some third-party trace. None was found. No Wikipedia, no Wikidata, no Crunchbase, no press coverage, no trade publication mentions, no association memberships. The LinkedIn profile is the sole third-party anchor (with a potentially mismatched URL).

**+27 points available:** Wikidata entry (+8), Crunchbase profile (+5), Jordan Chamber of Commerce listing (+4), one press mention or partner announcement (+5), GBP (+3), corrected LinkedIn URL (+2).

---

### Content E-E-A-T — 38/100

**Strongest signals:** ISO 9001:2015 certification (claimed), SGS and Intertek inspection references, specific product grades, trade finance terminology (LC, SBLC, UCP 600), multilingual support (EN/AR/ZH).

**Weakest signals:** All blog content attributed to "Editorial Team" with no credentials. Zero external citations in any article. About page inaccessible to crawlers. Statistics conflict with site data layer and are unsourced. Technical knowledge is evident in product spec detail but exists in schema (invisible) rather than prose (visible).

**+18 points available:** Named author attribution, one sourced market data post, accessible static About page.

---

### Technical GEO — 34/100

**Strengths:** robots.txt is exemplary — 15+ AI crawlers explicitly allowed including GPTBot, ClaudeBot, PerplexityBot, BingPreview, cohere-ai, Omgilibot. llms.txt exists and is well-structured. No noindex directives on public pages.

**Critical weakness:** Pure CSR React SPA. Every crawler without JavaScript execution receives a blank shell. The Vite pre-render step produces copies of `index.html` rather than route-specific static HTML. The solution is known and the data is ready — the build-time injection step is missing.

**+28 points available:** Static content injection at build time. Highest-ROI technical fix available.

---

### Schema & Structured Data — 41/100

**Crawler-visible (3 schemas):** Organization, WebSite + SearchAction, LocalBusiness — all valid and well-formed. Rich `knowsAbout` array (14 topics), correct NAICS/ISIC codes, NAP data.

**JS-injected (25+ schemas, invisible):** Product (7), FAQPage (9), BreadcrumbList (8+), WebPage/speakable (8), Service OfferCatalog (1). Schema content quality is high. Delivery is the failure.

**Key gaps:** No Article schema on blog posts (not defined in `pageSchemas`). No Person schema for any author or team member. sameAs: 1 platform, 6 placeholders commented out. foundingDate conflict. priceRange conflict.

**+31 points available:** Static injection of existing schemas + homepage FAQPage in `index.html` + Article + Person schemas for blog content.

---

### Platform Optimization — 38/100

| Platform | Score | Key Barrier |
|---|---|---|
| Google AI Overviews | 44/100 | SPA rendering; FAQPage schemas invisible |
| Bing Copilot | 43/100 | No Webmaster Tools; LinkedIn incomplete |
| Google Gemini | 36/100 | No GBP; no YouTube; sameAs too sparse |
| Perplexity AI | 35/100 | No community validation; stale dateModified |
| ChatGPT Web Search | 32/100 | No entity anchors; founding date conflict |

Google AI Overviews scores highest because Googlebot has second-pass JavaScript rendering capability — schema will eventually be processed, even if delayed. ChatGPT scores lowest because entity recognition (not content quality) is the primary gate, and Trilogy has zero external entity anchors.

---

## Quick Wins (Implement This Week)

1. **Add homepage FAQPage schema statically to `index.html`** — Paste the 6-question FAQPage JSON-LD block directly after the LocalBusiness schema (line 197). Zero build tooling required. Makes 6 high-intent Q&A pairs visible to GPTBot, ClaudeBot, and PerplexityBot on next crawl. Est. impact: +8 Citability, +5 Schema.

2. **Create a Wikidata entity for Trilogy Supplies Commercial Agencies Trading LLC** — Go to wikidata.org/wiki/Special:NewItem. Required: label, instance of (Q4830453 business), country (Q810 Jordan), industry, website, inception date. Once QID assigned, uncomment line 97 of `structuredData.ts` and add QID URL to `index.html` Organization `sameAs`. Est. impact: +12 Brand Authority.

3. **Fix the founding date conflict** — Verify against Jordan Commercial Registry. Update `index.html` (line 99), `public/llms.txt`, `src/data/structuredData.ts` (line 46), `src/pages/About.tsx`, `src/pages/Home.tsx`. Est. impact: +4 Brand Authority, +3 Schema.

4. **Fix the sameAs LinkedIn URL** — Verify canonical URL, update `structuredData.ts` (line 95) and `index.html` (line 136). Est. impact: +3 Brand Authority.

5. **Update llms.txt** — Add `last-updated: 2026-06-24`, a dated "Recent Transactions" entry, and a `## Pages` section. Est. impact: +4 Technical GEO, +3 Citability.

---

## 30-Day Action Plan

### Week 1: Schema Delivery (Highest ROI)
- [ ] Add homepage FAQPage schema as 4th static block in `index.html`
- [ ] Write post-build script to inject `pageSchemas[route]` into each `dist/[route]/index.html` (all 7 product routes + contact + about)
- [ ] Fix `sameAs` LinkedIn URL in `index.html` and `structuredData.ts`
- [ ] Fix founding date conflict across all 6 sources
- [ ] Fix `priceRange` conflict (update `index.html` LocalBusiness to `"$$$$"`)

### Week 2: Brand Entity Creation
- [ ] Create Wikidata entity; add QID to `sameAs` in `index.html` and `structuredData.ts`
- [ ] Create Crunchbase profile (free tier); add URL to `sameAs`
- [ ] Claim Google Business Profile; complete all fields; request postcard verification
- [ ] Apply for Jordan Chamber of Commerce member directory listing
- [ ] Add Bing Webmaster Tools `msvalidate.01` meta tag to `index.html`; submit sitemap

### Week 3: Content & E-E-A-T
- [ ] Update 6 existing blog posts: named author byline, correct `datePublished`, 3-5 outbound citations per post
- [ ] Add visible FAQ section (4-6 Q&A blocks as static HTML) to homepage and fertilizers product page
- [ ] Debug and fix About page error boundary; add static content for crawlers
- [ ] Update `dateModified` on all pages to `2026-06-24`
- [ ] Update `public/llms.txt`: add `last-updated`, "Recent Activity" entry, `## Pages` section

### Week 4: Schema Expansion & Platform Signals
- [ ] Add Article schema and Person schema for blog authors; inject statically into `dist/blog/[slug]/index.html` files
- [ ] Update `sameAs` once Wikidata QID and GBP URL are confirmed
- [ ] Add IndexNow key file to `public/`
- [ ] Regenerate sitemap to include `/prices`, `/track`, all landing pages, blog index
- [ ] QA: verify all pre-rendered `dist/` HTML files have route-specific schemas from Week 1 build script

---

## Score Projection After Fixes

| Category | Current | 30-Day Target | Delta |
|---|---|---|---|
| AI Citability | 34 | 58 | +24 |
| Brand Authority | 15 | 42 | +27 |
| Content E-E-A-T | 38 | 56 | +18 |
| Technical GEO | 34 | 62 | +28 |
| Schema & Structured Data | 41 | 72 | +31 |
| Platform Optimization | 38 | 60 | +22 |
| **Overall** | **32** | **~58** | **+26** |

A score of ~58 (Fair) is achievable within 30 days through configuration and content changes with no major architectural rewrite. Reaching 70+ (Good) requires sustained content production (sourced blog posts, original market data), external brand building (press mentions, association memberships), and long-term resolution of the SPA rendering limitation.

---

## Appendix: Pages Analyzed

| URL | Crawlable Content | Key GEO Issues |
|---|---|---|
| `/` (homepage) | Yes — 3 static schemas + hero HTML | FAQPage invisible; no on-page FAQ prose |
| `/products/fertilizers` | Shell only (JS required) | Product schema invisible; no crawlable spec text |
| `/products/metals` | Shell only (JS required) | Product schema invisible |
| `/products/construction-materials` | Shell only (JS required) | Product schema invisible |
| `/products/energy` | Shell only (JS required) | Product schema invisible |
| `/products/srf` | Shell only (JS required) | Product schema invisible |
| `/products/sulphur` | Shell only (JS required) | Product schema invisible |
| `/products/phosphate` | Shell only (JS required) | Product schema invisible |
| `/about` | Error boundary | Critical — all E-E-A-T signals blocked |
| `/contact` | Shell only (JS required) | Contact FAQ schema invisible |
| `/markets` | Shell only (JS required) | Market data invisible |
| `/prices` | Shell only (JS required) | Not in sitemap |
| `/track` | Shell only (JS required) | Not in sitemap |
| `/blog` | Shell only (JS required) | Blog index invisible |
| `/blog/*` (6 posts) | Shell only (JS required) | No Article schema; anonymous authorship; zero citations |
| Landing pages (3+) | Returns homepage content | Not in sitemap; no page-specific schema |
| `robots.txt` | Static | Excellent — 15+ AI crawlers explicitly allowed |
| `llms.txt` | Static | Good content; no `last-updated`; no page-level entries |
| `sitemap.xml` | Static | Missing 8+ URLs |
