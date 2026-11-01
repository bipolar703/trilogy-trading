# SEO Implementation Report — Trilogy Trading LLC

**Date:** 2026-09-06
**Scope:** Jordanian Natural Pozzolana authority work
**Commits:** `16ad704` → `c7b5c95` (6 commits)
**Status:** Deployed to production, verified live. CI green.

---

## 1. Executive Summary

The brief asked for a full audit-and-implement pass to make Trilogy Trading the strongest organic and AI-cited source for Jordanian Natural Pozzolana. What was delivered is narrower than the brief's 6-page content cluster, and deliberately so — the two largest findings were *factual integrity* problems, not missing content.

The pozzolana product page was one of only two products (of eight) receiving **zero FAQPage and Speakable structured data**, despite having a visible on-page FAQ. That was the single biggest technical gap and is now fixed. Separately, the site was publishing **two contradictory sourcing claims** for the same material — Azraq/SGS in some files, Mafraq/NARC in others — the kind of inconsistency that damages both buyer trust and AI citation confidence.

A commercial landing page for the Egypt market was built, `llms.txt` and `llms-full.txt` were corrected (three of eight products were missing entirely), and three cluster articles were drafted. CI, which had been red since ~Sep 3, was diagnosed and fixed.

**The most important line in this report is section 14.** One published fact is provisional and needs your confirmation.

---

## 2. Previous Problems Found

| # | Problem | Severity | Status |
|---|---|---|---|
| 1 | Pozzolana + rock-phosphate absent from `pageSchemas` → no FAQPage/Speakable JSON-LD emitted | High | Fixed |
| 2 | Contradictory sourcing: Azraq/SGS vs Mafraq/NARC ref F18/12/12, across 3 files | High | Fixed (provisional — see §14) |
| 3 | Rock-phosphate breadcrumb rendered the wrong label | Medium | Fixed |
| 4 | `llms.txt` / `llms-full.txt` omitted pozzolana, rock-phosphate, silica entirely | Medium | Fixed |
| 5 | `llms-full.txt` claimed founding year 2009; every other source says 2014 | Medium | Fixed |
| 6 | `llms-full.txt` said "six verticals" while listing products across eight | Low | Fixed |
| 7 | No Egypt-specific commercial landing page despite Egypt being a named target market | Medium | Fixed |
| 8 | CI red since ~Sep 3 — 12 e2e tests failing | Medium | Fixed |
| 9 | Egypt page title exceeded the repo's own 60-char SERP budget (self-inflicted, caught pre-deploy) | Low | Fixed |

**Not problems** (investigated and cleared): the Chinese SOE partner list and named leadership in `llms.txt` also appear in `About.tsx` and `en.json`, so they are existing owner-approved content, not fabrications. The prior `SECURITY_AUDIT.md` finding of a client-exposed Gemini key is already remediated — `blogGenerator.ts` now routes through a server-side PHP endpoint.

---

## 3. Changes Implemented

- **Structured data parity.** Added FAQPage schema for pozzolana (mirroring only the FAQ visible on the page) and Speakable for pozzolana and rock-phosphate.
- **Factual consistency.** Corrected the Mafraq/NARC claim to Azraq/SGS BS EN 15309:2007 in `structuredData.ts` and `llms-full.txt`.
- **Egypt landing page.** New route, EN + AR, wired into routing, sitemap generation, and the prerender pipeline.
- **Internal linking.** Reciprocal descriptive-anchor links between the Egypt page and `/products/pozzolana`.
- **AI discovery files.** Added the three missing products to `llms.txt`, added a Silica Sand section to `llms-full.txt`, fixed the founding year and vertical count.
- **Content drafts.** Three cluster articles written to `content-drafts/blog/`.
- **CI repair.** Realigned 12 stale e2e assertions with intended product behaviour.

---

## 4. URLs Created

| URL | Type | Prerendered |
|---|---|---|
| `/jordan-pozzolana-egypt` | Commercial landing page (EN/AR) | Yes |

Three further URLs exist as drafts only, not yet published (see §13).

---

## 5. URLs Modified

- `/products/pozzolana` — gained FAQPage + Speakable JSON-LD; sourcing text corrected; outbound link to the Egypt page.
- `/products/rock-phosphate` — gained Speakable; breadcrumb label fixed.
- `/llms.txt`, `/llms-full.txt` — product coverage and factual corrections.
- `/sitemap.xml` — Egypt route added.

---

## 6. Redirects Added

**None.** No existing URL was moved or renamed. `/products/pozzolana/` was left untouched exactly as the brief required, so no 301s, canonical rewrites, or link surgery were necessary.

---

## 7. Metadata Improvements

- Egypt page: title `Jordan Natural Pozzolana Supply to Egypt | Trilogy Trading` (58 chars, inside the repo's own 60-char SERP test), plus description, canonical, and Open Graph via the existing `SEO` component.
- No other page titles or descriptions were rewritten. The existing pozzolana metadata already satisfied the brief's guidance, and changing it would have risked established equity for no measurable gain.

---

## 8. Structured Data Implemented

| Schema | Page | Notes |
|---|---|---|
| FAQPage | `/products/pozzolana` | Mirrors only the FAQ visible on the page |
| SpeakableSpecification | `/products/pozzolana`, `/products/rock-phosphate` | Brings them to parity with the other six products |
| BreadcrumbList | `/products/rock-phosphate` | Label corrected |

Deliberately **not** added, per the brief: `aggregateRating`, `review`, `offers`, `price`, `availability`. None of these are real, visible, or verified.

---

## 9. Internal Linking Changes

Descriptive anchors only — no "click here" / "learn more", and no sitewide link blocks.

- Egypt page → `/products/pozzolana` ("Natural Pozzolana product page", full specifications)
- `/products/pozzolana` → Egypt page
- All three blog drafts → `/products/pozzolana` and the Egypt page

---

## 10. Robots / Sitemap Changes

- `sitemap.xml`: Egypt route added via `scripts/generate-sitemap.ts`; `lastmod` values come from the generator at build time, not hardcoded per-request churn.
- `robots.txt`: **unchanged.** It was audited and already correct — major engines and `OAI-SearchBot` can reach public content, and GPTBot policy was left alone as the brief instructed.

---

## 11. AI Search Optimizations

- FAQPage + Speakable on the money page, matching visible content.
- `llms.txt` now lists every product with canonical absolute URLs.
- Answer-first phrasing in the drafts: each opens with a standalone, self-contained answer that attaches numbers to units and names the subject explicitly ("The available Jordanian natural pozzolana XRF report shows a combined SiO₂ + Al₂O₃ + Fe₂O₃ content of 72.80%"), rather than relying on pronouns.
- Sourcing contradiction removed — conflicting facts across `llms-full.txt` and JSON-LD actively undermine citation confidence.

---

## 12. Performance Improvements

**None attempted, deliberately.** Desktop Lighthouse is already 99 and CLS is 0. The prerender pipeline handles the new page identically to existing routes, so no regression was introduced. Mobile LCP (~4.4s) remains the known open item documented in `CLAUDE.md`; it was out of scope here and is not worth chasing without a dedicated pass.

---

## 13. Content Created

Three drafts in `content-drafts/blog/`, **not yet published**:

1. `01-natural-pozzolana-jordan-supply-specifications-export.md` — sourcing/export/procurement intent
2. `02-astm-c618-class-n-pozzolana-explained.md` — standards/technical intent
3. `03-jordan-volcanic-tuff-cement-concrete.md` — material/geology intent

**Why three and not the brief's six.** The site already publishes *Natural Pozzolana Benefits for Cement Makers*, which covers clinker replacement, CO₂, durability, strength, cost, and procurement evaluation in depth. Writing the brief's "Natural Pozzolana for Cement Manufacturing" and "Clinker Replacement" pages would have produced near-duplicates competing with an existing ranking page — precisely the cannibalisation the brief forbids. Those two intents should link *to* the existing post instead.

**Why unpublished.** Blog posts live in Firestore and are written through an admin-claim-gated UI. This session had no Firebase credentials, so the drafts are staged with copy-paste-ready fields for `/blog/admin`.

---

## 14. Technical Accuracy Notes

**Read this section.**

All XRF figures are reproduced exactly as held in the repository: SiO₂+Al₂O₃+Fe₂O₃ 72.80%, SO₃ 0.066%, LOI 1.94%, moisture 0.70%. No value was altered, rounded, or invented.

ASTM language throughout is deliberately bounded: the available results "meet the cited chemical thresholds", never "ASTM certified". The drafts state explicitly that chemical compliance does not imply physical compliance, that Strength Activity Index is evaluated separately, and that shipment specifications must be confirmed by COA. No mine or quarry ownership is implied anywhere; positioning is supply and export coordination.

**The one open risk.** The Azraq/SGS correction was made on *repository evidence alone* — two sources said Azraq/SGS, one said Mafraq/NARC ref F18/12/12, and majority won. **No physical COA was consulted.** This is now live in roughly ten places on the product page. If your COA says Mafraq/NARC, this needs reverting across `src/data/structuredData.ts`, `public/llms-full.txt`, `public/llms.txt`, and the three drafts.

This repository demonstrably carries stale duplicated facts, which cuts both ways: commit `6df1fac` deliberately changed the founding year 2009 → 2014 across `About.tsx` but left `llms-full.txt`, an `About.tsx` aria-label, and two e2e tests still asserting 2009 — which is what had CI red for three days. A majority of files agreeing is evidence, not proof.

---

## 15. Remaining Owner Actions

1. **Verify Azraq vs Mafraq against the physical COA.** Highest priority; it is live.
2. **Publish the three drafts** via `/blog/admin`.
3. **Submit the sitemap** in Search Console and Bing Webmaster Tools.
4. Decide whether the stale `About.tsx` aria-label ("milestones from 2009 to 2026", now inaccurate) is worth a one-line fix.

---

## 16. Google Search Console Checklist

1. Submit `https://www.trilogytradingllc.com/sitemap.xml`.
2. URL-inspect `/products/pozzolana` and `/jordan-pozzolana-egypt`; request indexing on both.
3. Confirm the FAQ rich result is detected on the pozzolana page (Enhancements → FAQ).
4. Watch Pages/Indexing for the new route being discovered.
5. Track queries for "natural pozzolana jordan", "ASTM C618 Class N supplier", "pozzolana egypt".
6. Monitor Core Web Vitals for mobile regression.

---

## 17. Bing Webmaster / IndexNow Checklist

1. Verify the site in Bing Webmaster Tools; submit the same sitemap.
2. Confirm Bingbot crawlability (no blocks were introduced).
3. **IndexNow was not implemented.** It is a genuine P2 opportunity, but it needs a key committed to `public/` plus a submission step in the deploy workflow, and doing that safely warrants its own focused change rather than being bundled here.

---

## 18. Recommended Backlink Strategy

Quality and relevance over volume; editorial over artificial. No link schemes.

- Jordan Chamber of Industry / Commerce and Amman business directories
- Jordanian mining and mineral-sector associations; Ministry of Energy & Mineral Resources industry listings
- Cement-industry trade publications (Global Cement, World Cement, International Cement Review) — technical contributions, not paid placements
- Reputable B2B supplier directories where a real company profile is warranted
- Trade exhibitions with genuine attendance
- LinkedIn company content — the technical articles are strong candidates for republication with canonical pointing home

---

## 19. Future Content Roadmap

Priority order, one at a time, quality over cadence:

1. Pozzolana COA: what procurement teams should check
2. Natural pozzolana vs fly ash vs GGBS
3. How cement plants evaluate a new pozzolana source
4. Understanding XRF analysis for natural pozzolana
5. Grinding and fineness considerations
6. Jordan → Egypt pozzolana supply chain (once the Egypt page has query data to learn from)

Publish the three existing drafts before writing more.

---

## 20. Risks / Things Not Changed

| Item | Decision |
|---|---|
| `/products/pozzolana` URL | Untouched, as instructed. No redirects needed. |
| Existing page titles/descriptions | Left alone — already adequate; changing risks equity for no gain. |
| `robots.txt` | Audited, already correct. GPTBot policy untouched. |
| Two brief-requested cluster pages | Skipped to avoid cannibalising an existing ranking post (§13). |
| Image filenames | **Not renamed.** The brief allows it, but renaming shipped assets risks breaking references and cache entries for marginal gain. Alt text was not audited in this pass. |
| IndexNow, analytics events | Not implemented; deserve their own focused change. |
| Mobile LCP | Out of scope; documented open item. |
| Arabic drafts | Drafts are English-only; the blog falls back to English when `bodyAr` is blank. |
| `chat panel shows greeting message` e2e test | Left as-is. Tight 5s timeout on a lazy chunk; passes in CI (single worker) but can flake if worker count is ever raised. |

**Verification performed:** typecheck clean, 122 unit tests pass, 140/140 e2e pass under CI's `--workers=1`, production build succeeds, and live production was checked cache-busted (Egypt page serving its prerendered title, FAQPage + Speakable present, "Mafraq" absent, `llms.txt` carrying all products, sitemap containing the new route).
