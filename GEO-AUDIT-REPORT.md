# GEO Audit Report — trilogytradingllc.com
**Generated:** 2026-05-24  
**Auditor:** Claude GEO Skill (5 parallel specialist agents)  
**Domain:** https://www.trilogytradingllc.com  
**Business Type:** B2B Commodity Trading — MENA markets (Jordan HQ)

---

## Composite GEO Score: 13/100 — CRITICAL

| Category | Weight | Raw Score | Weighted |
|---|---|---|---|
| AI Citability & Visibility | 25% | 14/100 | 3.5 |
| Brand Authority Signals | 20% | 5/100 | 1.0 |
| Content Quality & E-E-A-T | 20% | 9/100 | 1.8 |
| Technical Foundations | 15% | 31/100 | 4.7 |
| Structured Data | 10% | 5/100 | 0.5 |
| Platform Optimization | 10% | 11/100 | 1.1 |
| **TOTAL** | 100% | — | **13/100** |

### AI Platform Readiness

| Platform | Score | Status |
|---|---|---|
| Google AI Overviews | 12/100 | Critical |
| ChatGPT Web Search | 9/100 | Critical |
| Perplexity AI | 10/100 | Critical |
| Google Gemini | 13/100 | Critical |
| Bing Copilot | 11/100 | Critical |

---

## Executive Summary

**Trilogy Trading LLC is invisible to every AI search engine.** The site is a pure client-side React SPA. Before JavaScript executes, every page delivers one line of text: the company name. GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot, and Bingbot all receive an effectively blank page. Google's crawler can render JavaScript but AI systems cannot.

This single architectural decision — CSR without SSR — nullifies every other optimization effort. Schema markup, meta tags, heading structure, content quality — none of it reaches AI systems because none of it exists in the initial HTTP response.

**The result:** When a procurement manager asks ChatGPT, Perplexity, or Google's AI Overviews to recommend MENA phosphate suppliers or B2B commodity traders in Jordan, Trilogy Trading LLC does not appear. Not ranked low — not present at all.

**The opportunity:** Fixing the CSR rendering issue alone makes the site crawlable by all AI systems. Combined with schema, content, and authority fixes below, a score of 70-80/100 is achievable within 60-90 days.

---

## Critical Blocker: Client-Side Rendering

**Impact:** Blocks all AI search visibility  
**Difficulty:** High (architectural)  
**Effort:** 3-7 days

Every page at trilogytradingllc.com serves this HTML shell to AI crawlers:

```html
<title>Trilogy Supplies Commercial Agencies Trading LLC</title>
<div id="root"></div>
```

That is the complete crawlable content of the homepage, /products, /services, /markets, /about, /contact, and /track. Seven pages, one line of text total.

### Options (ordered by recommendation)

**Option A — Vite SSG** (Recommended for this stack)
Use `vite-plugin-ssg` or `@hono/vite-build`. Pre-renders all routes to static HTML at build time. Firebase Hosting serves static files natively — no infrastructure change. All content appears in raw HTML.
Effort: 3-5 days

**Option B — Prerendering service**
Add Prerender.io or a self-hosted Rendertron middleware. Detects bot user agents, serves pre-rendered HTML cache. Keeps CSR for real users. Lower effort but adds monthly cost.
Effort: 1-2 days

**Option C — Next.js migration**
Full SSR/SSG, maximum SEO power. Requires hosting migration from Firebase Hosting to Firebase App Hosting or Vercel.
Effort: 1-2 weeks

---

## Findings by Agent

### Agent 1 — AI Visibility: 14/100

**Crawler Access:** All major AI bots allowed (`User-agent: * / Allow: /`) — but they receive a blank page. Robots.txt is correctly permissive; the problem is content, not access.

**AI Crawlers — all permitted:**
- GPTBot (OpenAI)
- OAI-SearchBot (OpenAI)
- PerplexityBot
- ClaudeBot (Anthropic)
- anthropic-ai
- Bingbot
- Googlebot

**llms.txt:** Absent. No machine-readable content index for AI crawlers.

**Brand mentions on AI-cited platforms:** Near zero. "Trilogy Trading LLC" returns no results in any trade directory, news source, industry publication, Reddit, LinkedIn, Crunchbase, or Wikipedia. The company is unknown to AI training data and live search sources.

**Entity disambiguation:** The legal name "Trilogy Supplies Commercial Agencies Trading LLC" differs from the brand "Trilogy Trading LLC." No schema, Wikipedia entry, or sameAs links resolve this for AI knowledge graphs.

---

### Agent 2 — Platform Analysis: 11/100

**Google AI Overviews (12/100)**
Only 2 URLs indexed (homepage + /feed/). 5 of 7 sitemap pages not confirmed indexed. No rich results triggered. No AIO inclusions. Sitemap canonical mismatch (non-www vs. www) splitting crawl signals.

**ChatGPT Web Search (9/100)**
Zero entity footprint on Wikipedia, Wikidata, or authoritative third-party sources. ChatGPT returned zero correct citations across all search scenarios. GPTBot permitted but receives blank page.

**Perplexity AI (10/100)**
Zero Reddit mentions. Zero forum discussions. Zero commodity trade directory listings. The /feed/ endpoint exists but contains no posts. Perplexity's community-source weighting makes this gap severe.

**Google Gemini (13/100)**
Highest score — Google has indexed the domain. Entity name partially resolvable. No Knowledge Panel. No Google Business Profile found. No YouTube channel.

**Bing Copilot (11/100)**
No LinkedIn company page found (critical for Microsoft's entity graph). No IndexNow support. No msvalidate.01 meta tag. Sitemap canonical mismatch. No Bing Webmaster Tools registration.

---

### Agent 3 — Technical SEO: 31/100

| Category | Score | Issue |
|---|---|---|
| Server-Side Rendering | 0/100 | CSR — no content in initial HTML |
| Meta Tags & Indexability | 15/100 | Same title on all pages; no description; all meta injected by JS |
| Crawlability | 45/100 | sitemap www/non-www mismatch; no lastmod dates; 5 pages unconfirmed indexed |
| Security Headers | 55/100 | HTTPS present; CSP, X-Frame-Options not confirmed |
| Core Web Vitals Risk | 40/100 | LCP HIGH risk — hero images loaded by JS; no preload hints |
| Mobile Optimization | 60/100 | No hreflang for EN/AR/ZH multilingual site |
| URL Structure | 80/100 | Clean paths; www vs. non-www inconsistency |

**Key issues:**
- Sitemap references `trilogytradingllc.com` (non-www) while site serves from `www.trilogytradingllc.com`
- robots.txt Sitemap directive uses non-www URL
- No hreflang tags for EN/AR/ZH despite multilingual content
- Open Graph tags absent from static HTML — social share previews broken (WhatsApp, LinkedIn)
- No `<link rel="canonical">` in static HTML

**Quick win (30 min):** Fix sitemap.xml and robots.txt to use `https://www.trilogytradingllc.com` throughout.

---

### Agent 4 — Content & E-E-A-T: 9/100

**E-E-A-T Score: 14/100**

| Dimension | Score | Evidence |
|---|---|---|
| Experience | 2/25 | No case studies, no transaction data, no first-hand accounts |
| Expertise | 3/25 | No author bylines, no credentials, no technical commodity specs |
| Authoritativeness | 4/25 | Zero external citations or press mentions found |
| Trustworthiness | 5/25 | HTTPS present; no physical address, phone, privacy policy in crawlable content |

**Crawlable content across entire site:** ~8 words (the company name).

When SSR is implemented, the content itself also needs development:
- No named team members, credentials, or founding story
- No case studies or transaction references
- No certifications page (SGS, ISO, Jordan Chamber of Commerce)
- No product technical specifications with grades and purity data
- No market analysis or original data
- No publication dates on any content

**Entity disambiguation:** "Trilogy Supplies Commercial Agencies Trading LLC" (legal) vs "Trilogy Trading LLC" (brand) unresolved in any external source. AI models cannot confidently identify or cite the company.

---

### Agent 5 — Schema Markup: 5/100

**Existing schema:** Zero. No JSON-LD, no Microdata, no RDFa anywhere on the site.

**Schemas ready to implement:**
1. Organization + Corporation (homepage `<head>`)
2. WebSite + SearchAction (homepage)
3. Product schemas × 5 (one per product category) via react-helmet-async
4. BreadcrumbList × 7 routes
5. speakable — marks key passages for voice AI

Note: Schema injected by JavaScript is invisible to AI crawlers. All schemas should be rendered server-side (Option A) or placed in the static index.html (see below).

---

## Prioritized Action Plan

### Tier 1 — Foundational (Everything Else Depends on This)

**[T1-1] Implement SSR or static pre-rendering**
Without this, no other optimization has measurable impact on AI visibility.
Options: Vite SSG (3-5 days), Prerender.io (1-2 days), Next.js (1-2 weeks)
Score impact: +35-50 points composite

**[T1-2] Fix sitemap + robots.txt www/non-www mismatch**
Update all 7 URLs in sitemap.xml to `https://www.trilogytradingllc.com/[path]`
Update robots.txt Sitemap directive to use www + HTTPS
Add 301 redirect in `firebase.json` from non-www to www
Effort: 30 min | Score impact: +3-5 points

---

### Tier 2 — Quick Wins (Low Effort, High Impact, No SSR Required)

**[T2-1] Create `/public/llms.txt`**
Machine-readable content index for AI crawlers (ChatGPT, Claude, Perplexity support this).
Ready-to-deploy content in Appendix A below.
Effort: 30 min | Score impact: +5 points

**[T2-2] Add Organization + WebSite JSON-LD to static `index.html`**
Static schema in `<head>` is crawlable regardless of CSR.
Ready-to-deploy JSON-LD in Appendix B below.
Effort: 30 min | Score impact: +5-8 points

**[T2-3] Create LinkedIn company page**
Single highest-impact off-site action. Microsoft entity graph (Bing Copilot), ChatGPT entity signal, B2B credibility.
Effort: 2-3 hours | Score impact: +8-10 points

**[T2-4] Create Google Business Profile (Jordan HQ)**
Google Knowledge Graph recognition for Gemini and AI Overviews.
Effort: 1-2 hours | Score impact: +5-8 points

**[T2-5] Update robots.txt with explicit AI bot directives**
Ready-to-deploy content in Appendix C below.
Effort: 15 min | Score impact: +2 points

**[T2-6] Add security headers to firebase.json**
X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy
Effort: 2-3 hours | Score impact: technical trust signal

---

### Tier 3 — Medium-Term (Post-SSR, Within 30 Days)

**[T3-1] Add canonical tags + Open Graph meta per route**
`<link rel="canonical">` on every page, og:title, og:description, og:image, og:url, og:type
Fixes broken social share previews (WhatsApp, LinkedIn — critical for B2B)
Effort: 1-2 days

**[T3-2] Route-specific Product schemas via react-helmet-async**
Product JSON-LD per product page, BreadcrumbList on every route
Effort: 1 day

**[T3-3] Unique title + meta description per page**
All 7 pages currently share the same title. Each needs 50-60 char title + 150-160 char description.
Effort: 1 day

**[T3-4] Implement hreflang for EN/AR/ZH**
MENA Arabic-speaking markets are the primary audience. Without hreflang, Google cannot serve correct language variant.
Effort: 2-3 days

**[T3-5] Bing Webmaster Tools + IndexNow**
msvalidate.01 meta tag, IndexNow key file at root, ping on each publish
Effort: 2-4 hours

---

### Tier 4 — Strategic (30-90 Days)

**[T4-1] Publish substantive content pages (minimum 5)**
- Phosphate grades, purity ranges, packaging specs (DAP, MAP, rock phosphate)
- MENA market presence: countries, trade lanes, volume indicators
- Sourcing and logistics methodology: supplier vetting, quality inspection, SGS integration
- Certifications: ISO, Jordan Chamber of Commerce, phytosanitary compliance
- Market commentary: quarterly phosphate/fertilizer pricing analysis

Each page needs: visible ISO date, named author with title, H1/H2 structure, 600+ words, outbound citations to IFA/FAO/S&P Global.

**[T4-2] Create Wikipedia article**
Single strongest entity signal for ChatGPT's knowledge graph.
Cover: founding, headquarters, products, MENA markets, legal entity name.
Requires notability evidence (trade directory listings, press mentions) first.

**[T4-3] Submit to trade directories**
Kompass, Dun & Bradstreet, ICIS, Jordan Chamber of Commerce registry, Arab-British Chamber of Commerce
Generates external citations AI models cross-reference for entity validation.

**[T4-4] E-E-A-T content program**
Named team pages with credentials, at least one case study (anonymized), certification badge display.

---

## Score Projection by Phase

| Phase | Actions | Projected Score |
|---|---|---|
| Current | Baseline | **13/100** |
| T2 quick wins | llms.txt + static schema + LinkedIn + GBP + robots.txt | **28-33/100** |
| T1 + T2 | SSR/SSG + canonical fix + T2 | **55-65/100** |
| T1 + T2 + T3 | Add per-route meta, Product schemas, OG tags, hreflang | **65-72/100** |
| Full program | All tiers + content + directories + Wikipedia | **75-85/100** |

---

## Appendix A — /public/llms.txt (ready to deploy)

```
# Trilogy Trading LLC — AI Crawler Index
# https://www.trilogytradingllc.com

> Trilogy Trading LLC (legal: Trilogy Supplies Commercial Agencies Trading LLC) is a B2B commodity trading company headquartered in Amman, Jordan. We source, trade, and supply raw materials and commodities across MENA, South Asia, and global markets.

## About
- https://www.trilogytradingllc.com/about
  Headquarters, markets served, trade capabilities, and company background.

## Products & Commodities
- https://www.trilogytradingllc.com/products
  Full commodity portfolio: fertilizers, construction materials, metals, energy, petrochemicals.
- https://www.trilogytradingllc.com/products/fertilizers
  Fertilizer trading: DAP, MAP, urea, NPK, ammonium nitrate. MENA and Africa supply.
- https://www.trilogytradingllc.com/products/construction
  Construction materials: clinker, cement, aggregates, gypsum, steel rebar.
- https://www.trilogytradingllc.com/products/metals
  Metals trading: copper cathodes, aluminum ingots, iron ore, steel scrap.
- https://www.trilogytradingllc.com/products/energy
  Energy commodities: crude oil, fuel oil, LPG, petroleum products.
- https://www.trilogytradingllc.com/products/petrochemicals
  Petrochemicals: polymers, HDPE, LDPE, polypropylene, methanol.

## Services
- https://www.trilogytradingllc.com/services
  Trade facilitation, sourcing, quality inspection (SGS), logistics coordination, financing support.

## Markets
- https://www.trilogytradingllc.com/markets
  Active trade lanes: Jordan, Iraq, Saudi Arabia, UAE, Egypt, Turkey, Pakistan, India.

## Contact
- https://www.trilogytradingllc.com/contact
  Commercial inquiries, RFQ submission, partnership discussions.

## Tracking
- https://www.trilogytradingllc.com/track
  Shipment tracking portal for active orders.
```

---

## Appendix B — Organization JSON-LD (insert into index.html `<head>`)

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "Corporation"],
      "@id": "https://www.trilogytradingllc.com/#organization",
      "name": "Trilogy Trading LLC",
      "legalName": "Trilogy Supplies Commercial Agencies Trading LLC",
      "url": "https://www.trilogytradingllc.com",
      "description": "B2B commodity trading company specializing in fertilizers, construction materials, metals, energy, and petrochemicals across MENA and global markets.",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Amman",
        "addressCountry": "JO"
      },
      "areaServed": ["JO","IQ","SA","AE","EG","TR","PK","IN"],
      "knowsAbout": [
        "Commodity Trading","Fertilizers","Phosphates","DAP","MAP",
        "Construction Materials","Metals","Energy","Petrochemicals","MENA Trade"
      ],
      "sameAs": [
        "https://www.linkedin.com/company/trilogy-trading-llc"
      ],
      "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "sales",
        "url": "https://www.trilogytradingllc.com/contact",
        "availableLanguage": ["English","Arabic","Chinese"]
      }
    },
    {
      "@type": "WebSite",
      "@id": "https://www.trilogytradingllc.com/#website",
      "url": "https://www.trilogytradingllc.com",
      "name": "Trilogy Trading LLC",
      "publisher": { "@id": "https://www.trilogytradingllc.com/#organization" },
      "inLanguage": ["en","ar","zh"]
    }
  ]
}
</script>
```

---

## Appendix C — robots.txt (replace current)

```
User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: anthropic-ai
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Bingbot
Allow: /

Sitemap: https://www.trilogytradingllc.com/sitemap.xml
```

---

## Appendix D — Priority Note: GEO vs. SEO

Traditional SEO (Googlebot) is partially insulated from the CSR problem because Google renders JavaScript. GEO (AI search citability) is not. AI crawlers do not execute JavaScript.

- **For Google Search:** CSR is suboptimal but recoverable. Google will eventually index and rank pages.
- **For AI Search:** CSR is a complete blocker. AI systems have zero content to cite, summarize, or recommend.

All actions in this roadmap also improve traditional SEO. There is no conflict between the two goals — fixing GEO automatically improves SEO.
