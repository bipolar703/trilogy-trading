# GEO Audit Report: Trilogy Trading LLC

**Audit Date:** 2026-09-20
**URL:** https://www.trilogytradingllc.com
**Business Type:** B2B commodity trading brokerage (fertilizers, metals/steel, energy, SRF, sulphur, silica, pozzolana, rock phosphate) — MENA buyers, HQ Amman, Jordan
**Pages Analyzed:** 53 sitemap URLs (30 EN + 23 AR), spot-checked live via curl/WebFetch, cross-referenced against local `dist/` prerender output
**Supersedes:** `GEO-TECHNICAL-AUDIT.md` (2026-05-20) — that report describes a pre-prerender, pure-client-side-SPA state (empty `<div id="root">`, zero JSON-LD, no canonicals) which no longer reflects reality; do not act on its findings. `GEO-BRAND-MENTIONS.md` (2026-05-20) findings on third-party brand presence remain current and are reconfirmed below.
**Prior audit:** `GEO-AUDIT-REPORT.md` history, 2026-07-04, scored 44/100 — this report replaces it in place.

---

## Executive Summary

**Composite GEO Score: 57/100 (Fair)** — up from 44/100 in July 2026 (+13).

The prerendering pipeline (Playwright + `scripts/inject-schemas.mjs`) is working and is the site's biggest asset: every checked route ships real static HTML with baked-in JSON-LD, a fully open `robots.txt` with an explicit AI-crawler allowlist (GPTBot, ClaudeBot, PerplexityBot, Google-Extended, and more, all confirmed live), and a genuinely well-built `llms.txt`/`llms-full.txt` pair. Technical foundations scored 88/100 — the strongest category by far.

What's holding the composite down: **one live production bug is erasing an entire content category** (all 7 blog posts serve homepage HTML on the live Hostinger deploy, confirmed via curl on three separate slugs — the local `dist/` build is correct, so this is a deploy-sync issue, not a code bug), **brand authority is still a floor of 5/100** (zero Wikipedia/Wikidata/Reddit/YouTube, and the one LinkedIn URL the site cites in both its own schema and `llms.txt` returns a live 404), and **schema has a real regression** — duplicate `Organization`/`WebSite`/`LocalBusiness` JSON-LD blocks with conflicting `@id` values ship on every page (two separate injection paths — `vite-plugin-jsonld` at build time and `inject-schemas.mjs` at prerender time — aren't deduplicating against each other), and FAQ content that exists in the DOM on 6 landing pages has no `FAQPage` schema backing it anywhere.

None of these are infrastructure-level failures (nothing is unreachable, nothing is deindexed, nothing blocks a crawler) — they're specific, fixable defects sitting on top of solid infrastructure.

### Score Breakdown

| Category | Score | Weight | Weighted |
|---|---|---|---|
| AI Citability & Visibility | 91/100 | 25% | 22.75 |
| Brand Authority | 5/100 | 20% | 1.00 |
| Content Quality & E-E-A-T | 49/100 | 20% | 9.80 |
| Technical Foundations | 88/100 | 15% | 13.20 |
| Structured Data | 55/100 | 10% | 5.50 |
| Platform Optimization | 46/100 | 10% | 4.60 |
| **Composite** | | | **56.85 ≈ 57/100** |

| Platform Readiness | Score |
|---|---|
| Bing Copilot | 58/100 |
| ChatGPT Web Search | 53/100 |
| Google AI Overviews | 51/100 |
| Perplexity AI | 41/100 |
| Google Gemini | 29/100 |

---

## Critical Issues (fix before anything else)

### CRIT-1: All 7 blog posts serve homepage HTML on the live site
Verified via direct `curl` (no JS) against production on 3 slugs (`red-sea-disruptions-mena-commodity-prices`, `natural-pozzolana-benefits-for-cement-makers`, `how-to-evaluate-sulphur-suppliers-for-mena-markets`), with and without trailing slash: every `/blog/<slug>` URL returns HTTP 200 with the **homepage's** `<title>` and a canonical pointing to `/`, not itself. The local `dist/blog/<slug>/index.html` in the repo is correct — right H1, right self-referencing canonical, right `BlogPosting`+`FAQPage`+`BreadcrumbList` schema. This is a deploy-sync problem on Hostinger, not a build defect. GPTBot/ClaudeBot/PerplexityBot/Googlebot all read raw server HTML — none of them currently see any blog content; the entire "Commodity Pulse" market-intelligence strategy contributes zero GEO value until this is fixed.
**Fix:** rebuild and redeploy to Hostinger, then re-run `curl -s <url> | grep -o '<title>[^<]*</title>'` on all 7 blog URLs before closing this out.

### CRIT-2: Duplicate, conflicting JSON-LD on every page
Confirmed live on `/`, `/about`, `/products/pozzolana`, `/commodity-broker-jordan`, `/contact`: two `Organization` blocks share `@id` `#organization` (genuine duplicate), two `WebSite` blocks share `@id` `#website` but disagree on `name` ("Trilogy Supplies Commercial Agencies Trading LLC" vs "Trilogy Trading LLC"), and two `LocalBusiness` blocks use different `@id` values (`#localbusiness` vs `#local-business`) for what should be one entity. Root cause: `vite-plugin-jsonld` bakes schema into `index.html` at build time, and `scripts/inject-schemas.mjs` injects its own copies again during prerender post-processing; the dedup guard near `inject-schemas.mjs:1239` isn't catching every route.
**Fix:** pick one injection source, not both. Standardize the `LocalBusiness` `@id` to one value and reconcile the `Organization`/`WebSite` `name` fields.

### CRIT-3: `sameAs` LinkedIn URL is a dead link
`https://www.linkedin.com/company/trilogy-trading-llc` — cited in both the `Organization` schema `sameAs` array (`src/data/structuredData.ts`) and in `llms.txt` as a live company profile — returns HTTP 404, confirmed independently by two separate checks this session. A dead `sameAs` target actively works against entity trust for any system that dereferences it.
**Fix:** publish a real LinkedIn company page at that slug, or remove the reference until one exists.

### CRIT-4: Pozzolana page's coded Product/FAQPage schema isn't reaching production
`scripts/inject-schemas.mjs` (lines ~269-297) defines a full `Product` block for the pozzolana route, but the live `/products/pozzolana` page currently ships only the 6 base blocks (Organization/WebSite/LocalBusiness ×2 each) + `BreadcrumbList` — no `Product`, no `FAQPage`. This is the same class of deploy-sync issue as CRIT-1.
**Fix:** verify after the next redeploy; if still absent, check for a silent injection failure specific to this route.

---

## High Priority

**HIGH-1 — Canonical/sitemap URLs missing trailing slashes, causing an unnecessary 301 on nearly every page.** Every non-root canonical tag and every non-root `sitemap.xml` `<loc>` omits the trailing slash (e.g. `/products/pozzolana`), but Hostinger 301-redirects that exact URL to `/products/pozzolana/`, where the actual content lives. Confirmed on `/products/pozzolana`, `/jordan-pozzolana-egypt`, `/commodity-broker-jordan`, `/about`, `/blog`, `/contact`, `/ar` — effectively every listed URL except the homepage. Not a hard block (mainstream AI crawlers follow redirects), but it's crawl-budget waste and a self-referential inconsistency (a page claims to be canonical at a URL it doesn't serve from). `public/sitemap.xml` is currently showing as locally modified — check whether that in-progress edit already fixes this before re-doing it.

**HIGH-2 — Zero third-party brand corroboration.** Confirmed via direct MediaWiki Search API call: no Wikipedia/Wikidata entry (top results are unrelated "trilogy" pop-culture pages). No Reddit, no YouTube, no press, no trade-association mentions. Only generic, unmoderated B2B directory listings (Dun & Bradstreet, info-clipper.com). This is the single highest-leverage fix available: a Wikidata item (instance of: business, country: Jordan, inception: 2014, official website, `sameAs` back to the Organization schema) feeds ChatGPT, Perplexity, and Gemini's entity-recognition simultaneously, and Wikipedia notability is realistically out of reach for a company this size so don't chase it.

**HIGH-3 — No privacy policy or terms of service page.** `/privacy-policy`, `/privacy`, `/terms`, `/terms-of-service` all 404. For a company marketing Letters of Credit, SBLC, and "sovereign-grade instruments" while running a contact form, this is both a baseline E-E-A-T trust check (Google's Quality Rater Guidelines flag exactly this) and likely a compliance gap for EU/GCC contacts.

**HIGH-4 — `/about` and `/markets` have no `<h1>` anywhere.** Confirmed via direct grep of both files and their child components — both start at H2. H1 is the primary topic signal AI crawlers and search engines use.
**Fix:** add a real `<h1>` to `src/pages/About.tsx` and `src/pages/Markets.tsx`.

**HIGH-5 — FAQ content with no `FAQPage` schema on 6 landing pages.** `/commodity-broker-jordan` has 6 visible FAQ Q&As in the DOM (confirmed) with zero `FAQPage` JSON-LD. The same gap applies to `/buy-urea-jordan`, `/steel-rebar-supplier-mena`, `/dap-fertilizer-supplier`, `/hdpe-supplier-mena`. Note: `FAQPage` rich results have been restricted to gov/health sites since Aug 2023, so this won't win a SERP rich result — but it still feeds the Q&A structure directly to AI models parsing the page.

**HIGH-6 — `dist/_headers` is dead configuration.** Live CSP/HSTS/security headers (`curl -I` confirmed) don't match `dist/_headers` in the repo — different domain allowlists, different `max-age`. Hostinger doesn't natively read the Netlify/Cloudflare-Pages `_headers` convention; the live headers are set directly in hPanel or `.htaccess`. Any future header change made only in the repo's `_headers` file will silently fail to deploy.
**Fix:** reconcile or delete `_headers`, and document `.htaccess`/hPanel as the real source of truth.

---

## Medium Priority

- **"6 vs 8 commodity categories" inconsistency.** Homepage says 6, `/commodity-broker-jordan` says 8, `llms.txt` says "6 core" but lists 8 items. Pick one number, use it everywhere (homepage, `/commodity-broker-jordan`, `llms.txt`, `llms-full.txt`).
- **`/prices` displays third-party proxy indices under a Trilogy-branded "indicative prices" label** — Brent Crude as proxy for Fuel Oil/Gas Oil, Natural Gas as proxy for Urea/Fertilizers (`Prices.tsx` lines ~12-24). An AI citing this page as Trilogy's own pricing would actually be citing Alpha Vantage/FRED data one step removed. Either label the proxy nature clearly on-page or replace with genuine Trilogy indicative ranges. The page also fetches data client-side post-mount (`Prices.tsx` lines ~44-61) with no server-rendered fallback — a JS-limited crawler sees whatever the prerender snapshot happened to capture, not live numbers.
- **Blog posts default to "Trilogy Trading Editorial Team"** in `src/pages/BlogPost.tsx` (line ~288) unless a Firestore `post.author` field is set. Three named, credentialed founders exist on `/about` (Ziad, Eyad, Hani Shneikat) but are never connected to any actual content — verify whether live Firestore documents have author fields populated; if not, populate them.
- **Near-duplicate "pure broker / structured intermediary" boilerplate** repeated near-verbatim across the homepage, about-adjacent copy, and `/commodity-broker-jordan`. LLMs tend to deduplicate near-identical passages when selecting what to cite, so this repetition doesn't multiply citation odds — it just means the vaguest version of the sentence competes with itself. Give each page distinct framing.
- **Mobile LCP still ~4.4-4.5s** (documented in project notes; not re-measured live this pass). Three prior fix attempts (deferring hero-slide render) showed no measurable improvement and were reverted. Needs a dedicated PSI/field-data pass, not something addressable from static analysis.
- **No full street address** — footer/`/about` show only "Amman, Jordan," not a building/street address. Strengthens Trustworthiness and any future `LocalBusiness` schema precision.

---

## What Changed Since July 2026

**Resolved:**
- Sitemap missing landing pages → all 32 unique routes now present (53 with `/ar`)
- FAQ accordion hiding answer text from crawlers until click → `LandingPageTemplate.tsx` now uses native `<details>/<summary>`, answer text always in DOM
- Canonical "captured too early" race (commit `b8ebeff`) → verified fixed across all 7 sampled routes; none regress to the homepage canonical
- Pure client-side SPA invisible to crawlers → full Playwright prerender + schema injection pipeline confirmed live and working

**New or persisting:**
- Blog CDN deploy-sync bug (CRIT-1) — new this audit, and it's a regression risk every deploy until caught by an automated check
- Schema duplication (CRIT-2) — new finding, root cause identified (dual injection paths)
- Zero third-party brand corroboration — unchanged at 5/100 since the May brand-mentions audit

---

## Prioritized Action Plan

| Priority | Action | Effort |
|---|---|---|
| P0 | Redeploy so `/blog/<slug>` and `/products/pozzolana` serve their correct prerendered content (CRIT-1, CRIT-4) | Low |
| P0 | Fix duplicate Organization/WebSite/LocalBusiness `@id` conflicts — pick one injection source (CRIT-2) | Medium |
| P0 | Fix or remove the dead LinkedIn `sameAs` URL (CRIT-3) | Low |
| P1 | Create a Wikidata entity for Trilogy Trading LLC | Low |
| P1 | Add privacy policy + terms of service pages | Low |
| P1 | Add trailing slashes to sitemap `<loc>` and canonical values to match what the server serves | Low |
| P1 | Add `<h1>` to `/about` and `/markets` | Low |
| P1 | Add `FAQPage` schema to the 6 landing pages with FAQ content already in the DOM | Low |
| P2 | Standardize the commodity-category count sitewide (pick 6 or 8) | Low |
| P2 | Populate real author bylines on blog posts | Low |
| P2 | Clearly label `/prices` as proxy-index reference data, or replace with genuine Trilogy pricing | Medium |
| P2 | Reconcile or remove dead `dist/_headers` config | Low |
| P3 | Investigate mobile LCP (~4.4s) with fresh PSI/field data | High |
| P3 | Reduce duplicate "pure broker" boilerplate across pages | Medium |
