# 🏆 TRILOGY SUPPLIES — ELITE AUDIT REPORT

**Date:** 2026-06-28
**Project:** Trilogy Supplies — trilogytradingllc.com
**Stack:** React 18 + TypeScript + Vite 5 + Firebase 12 + Framer Motion 11 (LazyMotion/domMax) + Lenis + i18next
**Skills:** File Reading ✅ | Frontend Design ✅ | Performance Engineering ✅

---

## 🎯 EXECUTIVE SUMMARY

This is a **genuinely well-engineered** production frontend — the performance discipline is far above typical React/Vite projects: LazyMotion + `m` is used everywhere (not `motion`), scroll is consolidated into shared MotionValues, Lenis is skipped on touch, every route + heavy component is lazy, App Check and Firebase auth are deferred off the critical path, and the hero is prerender-aware to protect LCP. The **biggest remaining perf bottleneck is the 506 KB `firebase` chunk** ([vite.config.ts:218](vite.config.ts#L218)) — already deferred, but still the largest single asset on the site. The **biggest quick win is bounding the unlimited `onSnapshot` query** in [src/services/rfqService.ts:23](src/services/rfqService.ts#L23), which loads every lead on the admin page with no `limit()`. Security posture is strong — Firestore rules are strict and schema-validated, all keys live in env vars, App Check is enforced. The one real gap is **test coverage**: only 4 unit tests exist, all on services, zero component/render tests.

**Overall Score: 84 / 100**
**Performance Score: 60 / 70** ← weighted 70% of total

| Dimension | Score | Status |
|---|---|---|
| ⚡ Framer Motion Perf | 9/10 | 🟢 |
| 📜 Lenis + Scroll | 10/10 | 🟢 |
| 🔥 Firebase | 8/10 | 🟢 |
| 📦 Bundle + Code Split | 8/10 | 🟢 |
| 🎬 CinematicHero | 9/10 | 🟢 |
| 🌍 i18n + RTL | 10/10 | 🟢 |
| 🔍 SEO + Prerender | 9/10 | 🟢 |
| 🎨 Design System | 8/10 | 🟢 |
| 🔐 Security | 9/10 | 🟢 |
| 🧪 Test Coverage | 4/10 | 🔴 |

---

## 🔴 CRITICAL — Fix Today

> **[PERF/SCALE]** `src/services/rfqService.ts:23`
> **What:** `onSnapshot(query(collection(db,'leads'), orderBy('saved_at','desc')))` has **no `limit()`**. The admin RFQ page subscribes to the *entire* leads collection in real time.
> **Impact:** As leads accumulate, every admin page load downloads all documents and re-renders on every write. At a few thousand leads this is seconds of load + Firestore read cost on each snapshot.
> **Fix:**
> ```ts
> const [{ collection, onSnapshot, orderBy, query, limit }, { db }] = await Promise.all([
>   import('firebase/firestore'), import('@/lib/firebase'),
> ])
> const q = query(collection(db, 'leads'), orderBy('saved_at', 'desc'), limit(100))
> ```
> Add cursor pagination (`startAfter`) for older records.
> **Expected gain:** Admin page payload bounded to 100 docs regardless of table size; ~linear read-cost reduction.

*(No other true "fix today" issues found — the codebase has no exposed secrets, no missing cleanup, no render-blocking imports.)*

---

## 🟡 HIGH PRIORITY — This Sprint

> **[PERF]** `vite.config.ts:218` — `firebase` chunk = **506 KB** (largest asset)
> **What:** All non-auth/non-appcheck Firebase (firestore core) lands in one 506 KB chunk.
> **Impact:** Any page touching Firestore (Track, Blog, Contact submit) pulls the full chunk. It is deferred, so not LCP-critical, but it dominates secondary load.
> **Fix:** Confirm tree-shaking of `firebase/firestore` lite vs full — for read-only paths (Track's single `getDoc`, public blog reads) evaluate `firebase/firestore/lite` (no realtime listener code), which can cut 30–40%. Keep full SDK only for the admin/RFQ realtime path.
> **Expected gain:** ~150–200 KB off the Firestore chunk for read-only routes.

> **[TEST]** Project-wide — 4 unit tests, 0 component tests
> **What:** [src/test/](src/test/) covers `alphaVantage`, `fred`, `leadsService`, `tradeDeskAgent` only. No render/interaction tests on Navbar, CinematicHero, ContactForm, language switch, or routing.
> **Impact:** Regressions in hydration, i18n switching, or form validation ship undetected. Playwright is configured but coverage is unverified.
> **Fix:** Add Vitest + @testing-library tests for: language switch (EN↔AR + `dir` flip), ContactForm Zod validation, CinematicHero prerender path. Add one Playwright smoke per prerendered route.
> **Expected gain:** Catches hydration/i18n regressions pre-deploy.

> **[DESIGN]** SRF components use off-token green — `src/components/srf/SRFHero.tsx:144,194`, `SRFCompliance.tsx:127`
> **What:** Hardcoded `#22c55e`, `#4ade80`, `#16a34a` (eco-green) outside the navy/gold token system. `SRFHero.tsx:144` also sets `fontFamily: 'Arial Black, sans-serif'` — off the 5-font system.
> **Impact:** SRF (Solid Recovered Fuel) reads as a different brand. Green may be intentional eco-signalling, but it bypasses CSS variables, so it can't be themed or kept consistent.
> **Fix:** Promote the SRF green to named tokens (`--srf-green-400` etc.) in [globals.css](src/styles/globals.css) and reference via `var()`. Replace `Arial Black` with `Barlow Condensed` (the display font).
> **Expected gain:** Consistent sub-brand, themeable, no font FOUT.

> **[PERF]** `src/App.tsx:110` — `domMax` includes drag features that are never used
> **What:** `LazyMotion features={domMax}`. `domMax` = `domAnimation` + **drag + layout**. Grep shows no `drag` props anywhere; `layoutId` usage is in Navbar/BlogCategoryFilter (layout *is* used).
> **Impact:** `domMax` ships ~15 KB more than `domAnimation`. Drag code is dead weight.
> **Fix:** If you only need layout animations (not pointer drag), Framer has no built-in "layout-without-drag" feature bundle, so `domMax` is the correct choice **if** `layoutId` is kept. Verify layout animations are still needed; if not, drop to `domAnimation`. Otherwise leave as-is (justified).
> **Expected gain:** ~15 KB if drag/layout both droppable; otherwise no change (already optimal).

> **[DEPS]** Major versions behind — `react-router-dom` 6→7, `framer-motion` 11→12, `tailwindcss` 3→4, `firebase` 12.11→12.15
> **What:** Several majors available. Note: project header claims Router v7 but `package.json` pins `^6.22.0`.
> **Impact:** Missing perf/security patches; eventual upgrade debt.
> **Fix:** Patch-bump within-major now (`firebase`, `lenis`, `framer-motion` minor). Plan Tailwind 3→4 and Router 6→7 as scoped migrations (both have breaking changes).
> **Expected gain:** Security/perf patches; resolves stack-doc mismatch.

---

## 🟢 IMPROVEMENTS — Next Sprint

> **[PERF]** `src/components/CinematicHero.tsx:431,484` — counters trigger on `phase`, not IntersectionObserver
> **What:** `LiveNumber` animates when `phase >= 3/4` (mount cascade), not on viewport entry. It's above-the-fold so it's fine on Home, but the pattern animates even if hero is scrolled past during the cascade.
> **Fix:** Gate `LiveNumber` start on `useInView` (already imported) like `AmbientOrbs` does. Low priority — hero is always above fold.

> **[PERF]** `src/components/Navbar.tsx:50` — own `window.scroll` listener (`scrollY > 20`)
> **What:** A second scroll listener exists alongside the consolidated `scrollMotionValues`. It is RAF-throttled and `passive`, so cost is minimal.
> **Fix:** Derive `scrolled` from the shared `scrollY` MotionValue via `useMotionValueEvent` to eliminate the extra listener. Optional.

> **[DESIGN]** Hardcoded third-party brand hex — `Footer.tsx:327` (#0A66C2), `WhatsAppButton.tsx:23` (#25D366)
> **What:** LinkedIn/WhatsApp brand colors inline.
> **Fix:** Acceptable (these are external brand constants), but move to a `BRAND_COLORS` const for single-source. Cosmetic.

> **[A11y/PERF]** `src/components/CinematicHero.tsx:18` — `LIVE_DATA` is static, labelled "Live Indicative"
> **What:** Prices are hardcoded constants, not live. No reflow risk (good), but copy says "Live."
> **Fix:** Either wire to the same `alphaVantage` service LiveTicker uses, or relabel "Indicative" to avoid implying real-time. Business decision.

> **[PERF]** `src/lib/blog.ts:51` — `fetchPosts()` default has no limit
> **What:** When called without `limitN`, returns all posts. Fine at current scale; verify the Blog page passes a cap.
> **Fix:** Default `fetchPosts(limitN = 24)` and paginate. Low risk today.

---

## ⚡ FRAMER MOTION OPTIMIZATION PLAN

**Already correct** — this is the project's strongest area. `m` + `LazyMotion` is used in **every** component (verified across 50+ files); `motion` (full bundle) appears nowhere except `AnimatedStat.tsx` which uses `motionValue`/`animate` primitives (fine).

| Component | Current Import | Verdict | Action |
|---|---|---|---|
| App.tsx | `LazyMotion features={domMax}` | ✅ justified (layoutId in use) | Verify drag unused → consider `domAnimation` |
| CinematicHero | `m` + primitives | ✅ optimal | — |
| All others | `m` from framer-motion | ✅ optimal | — |

**Inline variants (recreated per render) — minor:**
- [src/components/Logo.tsx:70,86](src/components/Logo.tsx#L70) — `variants={{ hover: {...} }}`
- [src/components/PageTransition.tsx:48](src/components/PageTransition.tsx#L48) — inline `variants={{`

Fix: hoist these to module-level constants. Tiny gain, but the only framer nits in the codebase.

```tsx
// Logo.tsx — hoist out of component
const HOVER_VARIANT = { hover: { y: -3 } }
// ...
<m.span variants={HOVER_VARIANT} />
```

---

## 📦 BUNDLE ANALYSIS

**Built dist total:** 21 MB (includes images/fonts/video); JS chunks below.

| Chunk | Size | Issue | Fix | Saving |
|---|---|---|---|---|
| firebase | 506 KB | Firestore core; pulled by any DB route | Try `firestore/lite` for read-only paths | ~150–200 KB |
| gemini (@google/genai) | 289 KB | Heavy | Already lazy (click-to-mount) ✅ | — |
| firebase-auth | 195 KB | Split out ✅ | Lazy via getAuthInstance ✅ | — |
| react-vendor | 164 KB | Expected | — | — |
| framer-motion | 122 KB | domMax | See drag note above | ~15 KB |
| index (main) | 114 KB | App shell | — | — |
| ProductDetail | 106 KB | Largest page chunk | Audit productData inlining | review |
| ar (i18n) | 64 KB | Arabic | Lazy ✅ (not in initial) | — |

**Verified lazy components:**
- [x] TradeDeskWidget (Gemini) — lazy ✅ (click-to-mount, [App.tsx:21,180](src/App.tsx#L21))
- [x] MarketNews — lazy ✅ ([Home.tsx:24](src/pages/Home.tsx#L24))
- [x] PartnersCarousel — lazy ✅ ([Home.tsx:25](src/pages/Home.tsx#L25))
- [x] SupplyMap — lazy ✅ ([Home.tsx:21](src/pages/Home.tsx#L21))
- [x] CookieBanner — lazy ✅ ([App.tsx:22](src/App.tsx#L22))
- [x] PWAInstallPrompt — lazy ✅ ([App.tsx:23](src/App.tsx#L23))
- [x] LiveTicker — lazy ✅ ([Navbar.tsx:11](src/components/Navbar.tsx#L11))
- [x] ar.json — lazy ✅ ([i18n.ts:28](src/i18n.ts#L28), separate `ar-*.js` chunk confirmed)

**Manual chunk strategy** ([vite.config.ts:204](vite.config.ts#L204)) is excellent — react-vendor, firebase split 3 ways, gemini/emailjs/i18n/web-vitals/lucide all isolated. `remotion`/`@remotion/player` marked `external` as a build guardrail. No notes.

---

## 🎬 CINEMATIC HERO AUDIT (496 lines)

**Ken Burns (TrilogyHeroVideo, 6 slides):**
- GPU composited? ✅ — pure `transform: scale()` keyframes ([TrilogyHeroVideo.tsx:83](src/components/TrilogyHeroVideo.tsx#L83))
- `transform`-only animation? ✅ — no width/height/top/left
- Mobile budget? ✅ — slides sliced to 3 on touch ([TrilogyHeroVideo.tsx:18,44](src/components/TrilogyHeroVideo.tsx#L18)); `setInterval` checks `document.hidden` and clears on unmount
- LCP-aware? ✅ — uses `background-image` not `<img>` deliberately so it doesn't override the early inline `#lcp-bg` LCP candidate (sophisticated, [TrilogyHeroVideo.tsx:26-31](src/components/TrilogyHeroVideo.tsx#L26))

**Scan line effect (CinematicHero):**
- CSS/compositor-driven? ✅ — percentage `y` transform on full-height wrapper, explicitly chosen over animating `top` ([CinematicHero.tsx:57-68](src/components/CinematicHero.tsx#L57))
- Paused when off-screen? Plays once on mount only (not looping) — no idle cost ✅

**Live prices:**
- Update mechanism: **none — `LIVE_DATA` is a static constant** ([CinematicHero.tsx:18](src/components/CinematicHero.tsx#L18))
- Causes layout reflow? ✅ No — static text, no polling
- Note: labelled "Live Indicative" but values are hardcoded (see Improvements)

**Counters (LiveNumber):**
- IntersectionObserver triggered? ❌ — triggered by `phase` mount cascade ([CinematicHero.tsx:431](src/components/CinematicHero.tsx#L431)). Acceptable (above fold).
- RAF-based? ✅ — framer `animate()` on a `useMotionValue`, writes via `textContent` (no React re-render, no reflow) ([CinematicHero.tsx:32-44](src/components/CinematicHero.tsx#L32))
- A11y ✅ — `aria-hidden` visual span + `sr-only aria-live` announced value

**Prerender awareness:** ✅ Excellent — `IS_PRERENDERED` short-circuits all `initial` states so hydration never hides prerendered content (documented LCP 13s→~1s fix, [CinematicHero.tsx:13](src/components/CinematicHero.tsx#L13)).

**AmbientOrbs:** ✅ Gated on `!prefersReducedMotion && !isTouch && useInView` — infinite loops paused off-screen and skipped on mobile.

**CinematicHero score:** 9/10 — only nit is counters not gated on `useInView`.

---

## 🔥 FIREBASE AUDIT

**Lazy initialization:** ✅ — auth via `getAuthInstance()` dynamic import ([firebase.ts:26](src/lib/firebase.ts#L26)); App Check deferred ([firebase.ts:39](src/lib/firebase.ts#L39))
**App Check deferred:** ✅ — `initAppCheck()` called from `requestIdleCallback` after first paint ([App.tsx:84-90](src/App.tsx#L84))

**Firestore query issues:**
| File:Line | Query | Problem | Fix |
|---|---|---|---|
| [rfqService.ts:23](src/services/rfqService.ts#L23) | `onSnapshot(leads, orderBy)` | **No `limit()`** | Add `limit(100)` + pagination |
| [blog.ts:51](src/lib/blog.ts#L51) | `fetchPosts()` default | No default cap | Default `limit(24)` |
| [blog.ts:69,81](src/lib/blog.ts#L69) | bySlug / featured | `limit(1)` ✅ | — |
| [Track.tsx](src/pages/Track.tsx) | single `getDoc` | bounded ✅ | — |

**onSnapshot leaks:** Only one listener exists ([rfqService.ts:25](src/services/rfqService.ts#L25)); it **returns `unsub`** and the contract documents calling it on unmount ✅ (verify AdminRFQ actually calls it in cleanup).

**Bundle contributions:** firebase 506 KB · firebase-auth 195 KB · firebase-appcheck (own chunk). Auth correctly excluded from read-only routes via lazy `getAuthInstance` ([firebase.ts:21-24](src/lib/firebase.ts#L21)). No `firebase/storage` imported in non-upload components ✅.

---

## 🌍 i18n + RTL AUDIT

**AR bundle status:** Lazy ✅ — `ar.json` only referenced in [i18n.ts:28](src/i18n.ts#L28), ships as separate `ar-*.js` (64 KB) chunk, not in initial bundle.
**Translation completeness:** **100%** — EN 945 keys = AR 945 keys (exact match).
**Missing AR translations:** None detected.

**RTL handling:** ✅ Excellent — `dir`/`lang` set on `<html>` at module load *before* React mounts ([i18n.ts:44-50](src/i18n.ts#L44)), so a hard refresh in Arabic has no LTR→RTL flash. `setLanguage('ar')` awaits the bundle before switching, preventing English-in-RTL flash ([i18n.ts:37](src/i18n.ts#L37)).

**Hardcoded strings bypassing i18n:** Some decorative/data strings in CinematicHero are literal (`AMMAN, JO — HQ`, `MARKETS OPEN`, `EST. 2014`, `20 ACTIVE MARKETS`, `Live Indicative`). These are aria-hidden chrome, but if AR users should see localized chrome, route them through `t()`.

---

## 🔍 SEO + PRERENDER AUDIT

**Prerender coverage:** 22 static routes prerendered ([scripts/prerender.ts:93-114](scripts/prerender.ts#L93)) — all 5 landing pages, all product categories, core pages. Dynamic routes (`/blog/:slug`, `/blog/admin`, `/login`, `/admin/rfqs`) intentionally skipped (correct — auth/dynamic).
**Missing from prerender:** None problematic. `/products/silica`, `/products/sulphur` included.

**Landing page meta:** 5 SEO landing pages exist as dedicated route components. JSON-LD injected two ways — `jsonLdPlugin()` at build ([vite.config.ts:43](vite.config.ts#L43)) + per-route BreadcrumbList via [App.tsx:94-107](src/App.tsx#L94). Verify each landing page sets a unique `<title>`/description via react-helmet-async (component-level — spot-check recommended).

**Web Vitals:**
- LCP: inline `#lcp-bg` img in index.html + first two hero slides preloaded → early LCP locked. ✅
- CLS: LiveTicker reserves `h-10` placeholder before prices load ([LiveTicker.tsx:84](src/components/LiveTicker.tsx#L84)) → no shift. ✅ Critical CSS inlined via Beasties ([vite.config.ts:8](vite.config.ts#L8)).
- INP: `reportWebVitals()` wired ([App.tsx:80](src/App.tsx#L80)); no obvious long tasks (counters use RAF/textContent, not React state).

---

## 🎨 DESIGN SYSTEM AUDIT [Skill #2]

**Brand token compliance:** 8/10 — `globals.css` (775 lines) defines the navy/gold token system; components mostly use `var(--*)` and Tailwind `navy-*`/`gold-*` classes.

**Off-brand / hardcoded colors:**
| File:Line | Value | Verdict | Fix |
|---|---|---|---|
| [SRFHero.tsx:144,194](src/components/srf/SRFHero.tsx#L144) | `#22c55e` green | Off-token sub-brand | Promote to `--srf-green` token |
| [SRFCompliance.tsx:127](src/components/srf/SRFCompliance.tsx#L127) | green gradient | Off-token | Tokenize |
| [Footer.tsx:327](src/components/Footer.tsx#L327) | `#0A66C2` LinkedIn | Acceptable (brand const) | Move to BRAND_COLORS |
| [WhatsAppButton.tsx:23](src/components/WhatsAppButton.tsx#L23) | `#25D366` WhatsApp | Acceptable (brand const) | Move to BRAND_COLORS |
| [AudioVisualizer.tsx:9-11](src/components/AudioVisualizer.tsx#L9) | canvas hex | Acceptable (Canvas API needs literals) | — |

**Font usage violation:** [SRFHero.tsx:144](src/components/srf/SRFHero.tsx#L144) — `fontFamily: 'Arial Black, sans-serif'` bypasses the Barlow Condensed display font.

**Font system:** ✅ 5-font system enforced in [globals.css:529-547](src/styles/globals.css#L529) (JetBrains Mono forced for `.font-mono` data). `!important` usage is justified (reduced-motion reset + mono enforcement + custom-cursor overrides) — no specificity-trap abuse found.

---

## 🔐 SECURITY AUDIT

| Severity | Finding | File:Line | Fix |
|---|---|---|---|
| 🟢 INFO | Firebase `apiKey` in client config | [firebase.ts:7](src/lib/firebase.ts#L7) | Normal & required — protected by App Check + Firestore rules. No action. |
| 🟢 GOOD | Firestore rules schema-validate every lead (19 fields, length caps, enum, server-time guard) | [firestore.rules:48](firestore.rules#L48) | — |
| 🟢 GOOD | Lead read gated on `request.auth.token.admin == true` | [firestore.rules:10](firestore.rules#L10) | — |
| 🟡 LOW | `blogPosts` write allows any authenticated user | [firestore.rules:31](firestore.rules#L31) | Tighten to `request.auth.token.admin == true` to match leads model |

**Firestore rules:** Reviewed — **strong**. Leads create-only with full schema validation, admin-only read, update restricted to `status`/`status_updated_at` with enum + server-time checks, no deletes. Shipments public-read/no-write. Newsletter create-only with email regex + 254-char cap.
**Storage rules:** No `storage.rules` file found — confirm Storage is unused, or add rules before enabling.
**App Check:** Deferred correctly ✅ ([App.tsx:84](src/App.tsx#L84)).
**Gemini / EmailJS keys:** In env vars only ✅ — no hardcoded secrets found (grep for `AIza`/`sk-`/`template_` clean). `.env.local`/`.env.production` all gitignored ✅ ([.gitignore:9-12,58,62](.gitignore#L9)).

---

## 🧹 QUICK WINS (< 30 min each)

| # | File:Line | Change | Time | Gain |
|---|---|---|---|---|
| 1 | [rfqService.ts:23](src/services/rfqService.ts#L23) | Add `limit(100)` to leads query | 5m | Bounded admin reads |
| 2 | [firestore.rules:31](firestore.rules#L31) | `blogPosts` write → `token.admin == true` | 5m | Locks down blog writes |
| 3 | [Logo.tsx:70](src/components/Logo.tsx#L70) | Hoist inline `variants` to const | 5m | Fewer per-render allocs |
| 4 | [PageTransition.tsx:48](src/components/PageTransition.tsx#L48) | Hoist inline `variants` to const | 5m | Same |
| 5 | [SRFHero.tsx:144](src/components/srf/SRFHero.tsx#L144) | Replace `Arial Black` with Barlow Condensed | 5m | Font consistency |
| 6 | [blog.ts:51](src/lib/blog.ts#L51) | Default `fetchPosts(limitN = 24)` | 10m | Future-proof reads |
| 7 | `package.json` | Fix stack-doc: Router pinned `^6`, header says v7 | 2m | Accuracy |
| 8 | `package.json` | Minor-bump firebase/lenis/framer-motion | 15m | Patches |
| 9 | Add `storage.rules` or confirm Storage unused | — | 15m | Close config gap |
| 10 | [CinematicHero.tsx:386](src/components/CinematicHero.tsx#L386) | Relabel "Live Indicative" or wire real data | 10m | Honest copy |

---

## 🗺️ PERFORMANCE ROADMAP

### Week 1 — Critical (do now)
- [ ] Add `limit(100)` + pagination to leads `onSnapshot` ([rfqService.ts:23](src/services/rfqService.ts#L23)) — bounded admin load
- [ ] Tighten `blogPosts` write rule to admin claim ([firestore.rules:31](firestore.rules#L31))
- [ ] Confirm AdminRFQ calls the returned `unsub` on unmount (verify no listener leak)

### Week 2–3 — Bundle + Caching
- [ ] Evaluate `firebase/firestore/lite` for read-only routes (Track, public blog) — est. ~150–200 KB saving on the 506 KB chunk
- [ ] Verify `domMax` vs `domAnimation` (drag is unused) — est. ~15 KB if layout also droppable
- [ ] Hoist inline variants (Logo, PageTransition); default-limit blog reads

### Month 2 — Architecture + Maintainability
- [ ] Build out test coverage: i18n switch, ContactForm validation, hero prerender path, 1 Playwright smoke per route (biggest current gap, 4/10)
- [ ] Tokenize SRF green sub-brand into CSS variables
- [ ] Plan Tailwind 3→4 and React Router 6→7 migrations (breaking; scope separately)

---

## 💡 TOP 3 ARCHITECTURAL RECOMMENDATIONS

1. **Bound and paginate all admin/list Firestore reads**
   Why: A B2B lead pipeline grows monotonically; an unbounded realtime `onSnapshot` is the one place this otherwise-disciplined app will degrade over time.
   How: `limit(N)` + `startAfter` cursor in [rfqService.ts](src/services/rfqService.ts); same default-limit pattern in [blog.ts](src/lib/blog.ts).
   Trade-off: Admin loses "all leads in one view" — solved with load-more.
   Impact: Constant load time + Firestore read cost regardless of data size.

2. **Split Firestore lite vs full by access pattern**
   Why: The 506 KB firebase chunk is the heaviest asset; most public routes only *read* a single doc (Track) or a small list (Blog) — they don't need realtime listener machinery.
   How: `firebase/firestore/lite` for read-only services; reserve full SDK for the admin realtime path.
   Trade-off: Two import surfaces to maintain.
   Impact: ~150–200 KB lighter secondary loads for the majority of visitors.

3. **Close the test gap before the next feature wave**
   Why: The app does sophisticated things (prerender hydration, lazy i18n, deferred Firebase) that are exactly the kind of thing that breaks silently on dependency bumps. 4 service-only tests can't catch a hydration or RTL regression.
   How: Vitest + Testing Library for i18n/forms/hero; Playwright smoke per prerendered route in CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)).
   Trade-off: Upfront authoring time.
   Impact: Safe dependency upgrades (Tailwind 4, Router 7) and confident deploys.

---

*Trilogy Supplies — Elite Audit Report*
*Skills: File Reading ✅ · Frontend Design ✅ · Performance Engineering ✅*
*Verdict: A top-decile React/Vite production frontend. Perf engineering is the standout; testing is the one real gap.*
