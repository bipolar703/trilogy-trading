# GEO Audit Report: Trilogy Supplies Commercial Agencies Trading LLC

**Audit Date:** 2026-07-04
**URL:** https://www.trilogytradingllc.com
**Business Type:** Agency/Services — B2B commodity trading brokerage (fertilizers, metals/steel, energy, SRF, pozzolana, sulphur, silica)
**Pages Analyzed:** 28 (19 from sitemap.xml + 9 live pages missing from the sitemap: `/prices`, `/track`, `/products/silica`, `/products/pozzolana`, and 5 dedicated SEO/GEO landing pages)

---

## Executive Summary

**Overall GEO Score: 44/100 (Poor)**

Trilogy Trading has real technical GEO infrastructure — an exemplary AI-crawler-friendly robots.txt, working `llms.txt`/`llms-full.txt`, genuine Playwright-prerendered static HTML (not a JS-only shell), and rich Organization/FAQ/Article schema baked in at build time on most routes. That foundation is a marked improvement over the site's previous GEO audit (2026-06-24, scored 32/100 as a pure client-side SPA with blank crawler-facing HTML) — the prerendering work since then measurably fixed the worst failure mode. What's dragging the composite score down now is different: near-total absence from third-party platforms that AI systems use for entity confidence (Brand Authority: 5/100 — no Wikipedia/Wikidata, no Reddit, no YouTube, no B2B trade directories, LinkedIn unindexed), thin trust signals in the content itself (E-E-A-T: 40/100 — blog posts credited to "Editorial Team" despite three named founders existing on the About page, zero quantified case studies), and two concrete, fixable bugs actively suppressing citability on the exact pages built to earn it (a broken FAQ accordion pattern on the GEO landing pages, and the pozzolana product page's rich technical content not reaching the live site at all).

### Score Breakdown

| Category | Score | Weight | Weighted Score |
|---|---|---|---|
| AI Citability | 58/100 | 25% | 14.5 |
| Brand Authority | 5/100 | 20% | 1.0 |
| Content E-E-A-T | 40/100 | 20% | 8.0 |
| Technical GEO | 78/100 | 15% | 11.7 |
| Schema & Structured Data | 81/100 | 10% | 8.1 |
| Platform Optimization | 5/100 | 10% | 0.5 |
| **Overall GEO Score** | | | **43.8 ≈ 44/100 — Poor** |

*(Brand Authority and Platform Optimization are scored from the same underlying research — third-party platform presence — per this skill's Phase 2 subagent design, which combines both into a single "brand-mentions" investigation.)*

---

## Critical Issues (Fix Immediately)

None found at the "site is invisible to AI crawlers" level — robots.txt is fully open, prerendering works, and no page returned a 5xx or carried a `noindex` directive. This audit found no Critical-severity issues (a real improvement over the prior audit's client-side-only rendering failure).

---

## High Priority Issues (Fix Within 1 Week)

1. **Sitemap is missing 9 live, indexable pages — including all 5 dedicated GEO/SEO landing pages.** `/prices`, `/track`, `/products/silica`, `/products/pozzolana`, `/buy-urea-jordan`, `/steel-rebar-supplier-mena`, `/dap-fertilizer-supplier`, `/hdpe-supplier-mena`, `/commodity-broker-jordan` all return 200 (via a normal trailing-slash redirect), are fully prerendered with unique titles/descriptions, and are indexable — but don't appear in `sitemap.xml`. The sitemap generator's route list has drifted from the prerender route list. *Fix: reconcile both from one shared source (likely `scripts/generate-sitemap.ts` needs the same route list `scripts/prerender.ts` already has).*

2. **FAQ answers are invisible to text-reading crawlers on both GEO landing pages.** `src/components/landing/LandingPageTemplate.tsx`'s `FAQItem` component conditionally renders the answer `<p>` only after a user click (`AnimatePresence` + `useState(false)`) — the answer text is genuinely absent from the DOM until interaction, confirmed via direct fetch of `/buy-urea-jordan` and `/commodity-broker-jordan` (questions present, no answer paragraphs follow). `src/pages/Home.tsx`'s FAQ uses native `<details open>`/`<summary>`, which keeps answer text always in the DOM — that's why the homepage FAQ scores well. *Fix: port `LandingPageTemplate.tsx`'s FAQItem to the same `<details>/<summary>` pattern.*

3. **Pozzolana product page's technical content isn't reaching the live site.** `src/components/product/PozzolanaSections.tsx` contains a full ASTM C618 Class N compliance table (oxide composition, LOI, active-oxide percentages) and is wired into `ProductDetail.tsx` for `productId === 'pozzolana'` — but a direct fetch of the live `/products/pozzolana` page found none of this content (verified independently twice: zero matches for "ASTM C618", "72.80", "43.80"). This is either a stale-deploy artifact or a `whileInView`-gated Framer Motion reveal that Playwright's prerender capture isn't triggering. *Fix: verify this route is in the prerender route list and rebuild/redeploy; if still absent, check whether scroll-triggered animations are hiding content at prerender-capture time (same class of bug as the `/products/silica` and other `whileInView` sections — audit all product detail sections for this pattern).*

4. **Blog post schema (`BlogPosting`) depends on a live Firestore read succeeding during headless prerender — the only schema on the site delivered this way.** Every other schema type (`Organization`, `FAQPage`, `Product`, `LocalBusiness`) is written directly into static HTML by `scripts/inject-schemas.mjs` at build time. Blog posts instead rely on `fetchPostBySlug()` completing inside Playwright before a `useEffect` appends the JSON-LD — if App Check/reCAPTCHA stalls or the query is slow during that one prerender pass, the shipped static file silently ships with **zero** article schema, with no build-time warning. *Fix: move blog schema generation into `scripts/prerender.ts`/`inject-schemas.mjs`'s static path, reusing the field mapping already in `src/utils/schema.ts`'s `generateArticleSchema()` (the `/blog` index page already has a REST-API bypass for exactly this kind of reliability — extend that pattern to individual posts).*

5. **No author bylines anywhere on the blog — all content attributed to "Trilogy Trading Editorial Team."** The About page names three real founders with titles (Hani Shneikat/Founder, Ziad Shneikat/Managing Director & Co-Founder, Eyad Shneikat/Co-Founder & Head of Commercial, one with "10+ years in commodity brokerage" credited) — but none of them is connected to any actual content. This is the single biggest E-E-A-T gap: named human expertise exists but is never demonstrated.

6. **Duplicate, conflicting `<meta name="description">` and `<link rel="canonical">` tags on every non-homepage route.** Confirmed via curl on a product page, blog index, a blog post, and a landing page — each carries two description tags and two canonical tags: one from the base `index.html` template (homepage's default, e.g. canonical `.../`) and one page-specific value injected by react-helmet during prerender (e.g. canonical `.../buy-urea-jordan`, marked `data-rh="true"`). A crawler parsing raw HTML sequentially could pick the wrong (homepage) canonical/description for every non-home page. *Fix: in `scripts/inject-schemas.mjs` (or wherever the prerender post-processor touches `<head>`), replace the base template's description/canonical tags rather than letting react-helmet's version simply append alongside them.*

7. **Zero third-party brand corroboration anywhere.** No Wikipedia/Wikidata entry, no Reddit mentions, no YouTube presence, no press coverage, and absence from B2B trade directories (Kompass, Europages, TradeKey, ExportHub, EC21, IndustryStock) where directly comparable competitors (e.g. "Jordan Sulphur") do appear. LinkedIn page exists but is unindexed by search engines (zero followers/engagement signal visible). For a query like "who is Trilogy Trading LLC Jordan," an AI system today has nothing independent to corroborate — only the company's own claims.

---

## Medium Priority Issues (Fix Within 1 Month)

1. **`llms.txt` vs `llms-full.txt` factual contradiction.** `llms.txt` states "established in 2014" (matches Organization schema `foundingDate: 2014`); `llms-full.txt` states "operates ... since 2009" / "15+ years." These files exist specifically to be machine-read — an internal contradiction risks an AI citing the wrong founding year. Regenerate both from one shared data source.
2. **No `Person` schema entities for the three named founders**, despite them being named with titles on `/about`. AI systems answering "who founded Trilogy Trading" have no structured entity to cite.
3. **`/services` page's `Service` schema is client-injected only** (same fragility class as the blog issue, lower risk since it's not gated on an async data fetch) — should move to the static `inject-schemas.mjs` path for consistency.
4. **Certifications (ISO 9001:2015, SGS, Intertek, UCP 600) are asserted but not substantiated** — no certificate numbers, no issuing-body links, no verification page. A verifiable third-party record is citable; a bare claim is not.
5. **Founder bios are thin** — no credentials, prior-employer history, or verifiable trade qualifications beyond "10+ years."
6. **Product/technical standards are largely absent from the Services page** — commodity grades are named (Urea 46%N, DAP 18-46-0) but ASTM/EN/GB/JIS specs are rarely cited even where the site clearly knows them (product pages do this better).
7. **Headline stats have no disclosed methodology** — "98% Client Satisfaction," "98% on-time delivery," "24h Response Guarantee" appear without sourcing.
8. **`hreflang` alternates (en/ar/zh/x-default) all point to the identical English URL** — no Arabic or Chinese content actually exists yet; this is an incorrect pattern until real translations exist.
9. **Sitemap `<lastmod>` is uniformly the same date across every page** — reads as a build-timestamp stamp rather than genuine per-page freshness data, weakening its crawler-trust value.
10. **Domain registration date (~April 2024) is in tension with the "established 2014" claim.** Worth an internal check on whether the company operated under a different domain pre-2024 — a mismatch here is exactly the kind of thing a skeptical AI fact-check (or human due diligence) could flag.

---

## Low Priority Issues (Optimize When Possible)

1. `BreadcrumbList` for `/services`, `/markets`, `/projects`, `/products` (index) exists only client-injected, not in the static `inject-schemas.mjs` map — inconsistent with product/about/contact pages.
2. No `taxID`/business registration number on Organization schema (Jordan commercial registration would strengthen entity verification).
3. `LocalBusiness` schema uses array `@type: ['LocalBusiness','Organization']` — valid per spec, but worth spot-checking against Google's Rich Results Test since some parsers only read the first array element.
4. `www` and non-`www` both resolve 200 independently with no server-level 301 consolidating them (canonical tag mitigates but doesn't fully close this).
5. Organization schema's `sameAs` has only one entry (LinkedIn) — add Google Business Profile, Crunchbase, or trade-directory links as they're created.
6. Blog publishing is clustered in a 2-day burst (May 23-24, 2026) rather than a sustained cadence — fine for now, but worth establishing regular publishing.
7. Blog posts read as template-formulaic (problem → market overview → criteria → risk mitigation → CTA, repeated near-identically) — good numbers, generic packaging.

---

## Category Deep Dives

### AI Citability (58/100)

Per-page ranking: Homepage strongest (78/100, native `<details>/<summary>` FAQ, dense self-contained specs) → `/products/srf` (70) → `/products/fertilizers` (65) → sulphur blog post (50) → `/buy-urea-jordan` (48, undermined by the FAQ bug) → EPC+F blog post (40) → `/commodity-broker-jordan` (35) → **`/products/pozzolana` weakest (15, content not reaching live page)**.

Strong passages worth preserving as-is: the homepage FAQ's quality-assurance answer ("Every shipment undergoes third-party inspection by SGS or Intertek at point of loading..."), the DAP definition sentence ("18% nitrogen and 46% P₂O₅, widely used for pre-planting soil enrichment" — a textbook self-contained answer block), and the SRF page's calorific/chlorine/CO₂ figures.

Weakest passages are the two blog articles' closing paragraphs (vague, no numbers, nothing an AI would lift as fact) and `/commodity-broker-jordan`'s near-total lack of extractable content beyond one definitional sentence on the exact page targeting that query. Both landing pages need a static, always-rendered lead paragraph ahead of their (currently broken) FAQ accordion.

### Brand Authority & Platform Optimization (5/100)

Zero presence on Wikipedia/Wikidata, Reddit, YouTube, or trade press. LinkedIn page exists (two slightly different slugs surfaced — the one on the site's own footer vs. the one initially supplied — worth reconciling to one canonical URL) but is unindexed by search engines: no visible follower count, no indexed posts. Absent from every B2B trade directory checked (Kompass, Europages, TradeKey, ExportHub, EC21, IndustryStock) despite directly comparable competitors appearing there. All certifications (SGS, Intertek, ISO 9001:2015) are self-asserted with no independently verifiable record found.

This is expected to some degree for a small, privately-held regional brokerage — it is not itself evidence of illegitimacy — but the complete absence of even free, zero-effort listings (Kompass, Europages, a Wikidata item) is unusual even among peer-sized competitors and is the single most fixable, highest-leverage gap in this audit.

### Content E-E-A-T (40/100)

- **Experience (30/100):** blog articles cite real ports and plausible price data but contain no first-hand shipment narrative or "here's what we learned" moment; the Projects page has zero named case studies or quantified outcomes (only aggregate unverifiable stats like "50+ Projects").
- **Expertise (35/100):** three founders are named with titles on About, but every piece of content is bylined "Trilogy Trading Editorial Team" instead — a complete disconnect between the named humans and the content that should demonstrate their expertise.
- **Authoritativeness (45/100):** certifications named consistently but never substantiated with certificate numbers or issuing-body links; technical standards (ASTM/EN/GB/JIS) are cited well on some product pages but nearly absent from Services.
- **Trustworthiness (45/100):** legal entity name, founding year, and multiple contact methods are disclosed; no street-level address, zero testimonials, zero named clients, and unsourced headline stats ("98% Client Satisfaction") weaken this.

### Technical GEO (78/100)

Comprehensive AI-crawler allowlist (16+ bots explicitly permitted), confirmed-real prerendering (raw HTML fetches carry full text content and `data-prerendered="1"`, not an empty shell — a major, verified improvement over the prior audit), no indexability blockers anywhere checked, and both `llms.txt`/`llms-full.txt` present and well-structured. Undercut by the missing-sitemap-pages issue (see High #1) and the site-wide duplicate canonical/description tag bug (High #6), plus the llms.txt/llms-full.txt founding-date contradiction (Medium #1).

### Schema & Structured Data (81/100)

Strongest category. Product pages carry `Product`, `FAQPage`, `BreadcrumbList`, and `WebPage`+`speakable`; `/about` carries full `Organization`; `/contact` carries dual `LocalBusiness`+`Organization` with geo/hours/payment methods; the homepage carries `Organization`, `LocalBusiness`, `WebSite` with `SearchAction` (sitelinks search box), and a 6-question `FAQPage`. The gaps are architectural rather than absence: two page types (blog posts, `/services`) rely on client-side JS injection instead of the deterministic build-time path everything else uses, and founder `Person` entities don't yet exist despite the humans being named on `/about`.

### Platform Optimization (5/100)

See Brand Authority above — scored from the same investigation per this audit's methodology, since third-party platform presence *is* what both categories measure for a B2B brokerage of this size.

---

## Quick Wins (Implement This Week)

1. **Fix the landing-page FAQ accordion** (`src/components/landing/LandingPageTemplate.tsx`) to use `<details>/<summary>` like the homepage — one component change fixes both `/buy-urea-jordan` and `/commodity-broker-jordan` simultaneously.
2. **Add the 9 missing routes to `sitemap.xml`** — the prerender pipeline already knows about them; reconcile the route lists.
3. **Add author bylines to all 6 blog posts**, attributing to Ziad, Eyad, or Hani Shneikat by name with a one-line bio, instead of "Trilogy Trading Editorial Team."
4. **Verify and fix `/products/pozzolana`'s missing technical content** — confirm the route is in the prerender list and check for a `whileInView` reveal that isn't triggering during Playwright capture.
5. **Create a free Wikidata item and submit to Kompass + Europages** — zero-cost, highest-leverage brand-authority fix available at this company's size.

## 30-Day Action Plan

### Week 1: Fix what's broken
- [ ] Fix landing-page FAQ accordion rendering (`LandingPageTemplate.tsx`)
- [ ] Add missing 9 routes to sitemap.xml
- [ ] Investigate and fix pozzolana page's missing live content
- [ ] Fix duplicate canonical/description tags in `inject-schemas.mjs`'s head-rewriting logic

### Week 2: Attribution and trust
- [ ] Add named author bylines + short bios to all blog posts
- [ ] Add `Person` schema for the three founders, linked to Organization via `founder`
- [ ] Reconcile the `llms.txt`/`llms-full.txt` founding-date contradiction (one shared data source)
- [ ] Draft 3-5 case studies with quantified specifics (commodity, approximate tonnage, origin/destination, timeframe) for the Projects page

### Week 3: Third-party presence
- [ ] Create Wikidata item
- [ ] Submit to Kompass, Europages, and Jordan Chamber of Commerce / JEPA directory
- [ ] Reconcile the two LinkedIn URL slugs to one canonical page, link consistently from the site footer
- [ ] Add certificate numbers/verification links for ISO 9001:2015, SGS, and Intertek claims

### Week 4: Reliability and depth
- [ ] Move blog `BlogPosting` schema generation into the static build-time path (remove the live-Firestore prerender dependency)
- [ ] Move `/services` Service schema into the static `inject-schemas.mjs` path
- [ ] Add ASTM/EN/GB/JIS standard citations to the Services page per commodity grade
- [ ] Drop incorrect `ar`/`zh` hreflang alternates until real translated content exists
- [ ] Derive sitemap `lastmod` per-page instead of a uniform build-date stamp

---

## Appendix: Pages Analyzed

| URL | Title | GEO Issues |
|---|---|---|
| `/` (homepage) | Trilogy Supplies Commercial Agencies Trading LLC | Strong baseline; minor `sameAs` thinness |
| `/products` | Product Portfolio | Not in sitemap issue N/A (present); standard depth |
| `/products/fertilizers` | Fertilizers | Good citability; standards well-cited |
| `/products/metals` | Metals & Steel | Not deep-audited this pass |
| `/products/energy` | Energy Products | Not deep-audited this pass |
| `/products/srf` | Solid Recovered Fuel | Strong — FAQ + specs already good |
| `/products/sulphur` | Sulphur | Not deep-audited this pass |
| `/products/silica` | **Missing from sitemap** | Missing from sitemap.xml |
| `/products/pozzolana` | **Missing from sitemap; content gap** | Missing from sitemap.xml; rich technical content not reaching live page |
| `/services` | Trade Services | Service schema client-injected only, not static |
| `/projects` | Projects/Track Record | Zero named case studies, aggregate stats only |
| `/markets` | Markets | Not deep-audited this pass |
| `/prices` | **Missing from sitemap** | Missing from sitemap.xml |
| `/track` | **Missing from sitemap** | Missing from sitemap.xml |
| `/about` | About Trilogy Trading | Named founders present, but disconnected from content |
| `/contact` | Contact | Strong — dual LocalBusiness/Organization schema, FAQ |
| `/blog` (index) | CommodityPulse | REST-API bypass already used for reliability — good pattern |
| `/blog/how-to-evaluate-sulphur-suppliers-...` | Sulphur supplier evaluation | Good numbers, no author byline, BlogPosting schema fragile |
| `/blog/dap-fertilizer-demand-outlook-...` | DAP demand outlook | Not deep-audited this pass |
| `/blog/navigating-epcf-...` | EPC+F strategic imperative | Weak citability, generic consulting prose |
| `/blog/navigating-steel-rebar-import-costs-...` | Steel rebar import costs | Not deep-audited this pass |
| `/blog/navigating-indias-dap-fertilizer-demand-...` | India DAP demand outlook | Not deep-audited this pass |
| `/blog/red-sea-shipping-disruptions-...` | Red Sea shipping impact | Not deep-audited this pass |
| `/buy-urea-jordan` | **Missing from sitemap** | Missing from sitemap.xml; broken FAQ accordion |
| `/steel-rebar-supplier-mena` | **Missing from sitemap** | Missing from sitemap.xml |
| `/dap-fertilizer-supplier` | **Missing from sitemap** | Missing from sitemap.xml |
| `/hdpe-supplier-mena` | **Missing from sitemap** | Missing from sitemap.xml |
| `/commodity-broker-jordan` | **Missing from sitemap** | Missing from sitemap.xml; broken FAQ accordion; thin content |

**Fetch failures:** none. All 28 pages returned 200 (some via a standard trailing-slash 301 redirect first).
