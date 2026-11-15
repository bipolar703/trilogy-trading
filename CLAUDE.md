# Trilogy Starter — Project Notes

React 18 + TypeScript + Vite + Firebase (Auth, Firestore, Functions, App Check) B2B commodity trading site.

## Prerendering

Static prerender via Playwright (`scripts/prerender.ts`) captures 28 routes to `dist/<route>/index.html`, then `scripts/inject-schemas.mjs` post-processes.

Two separate prerender flags — don't conflate:
- `window.__IS_PRERENDERING__` — true only during the Playwright capture visit itself, before page JS runs. Use to suppress side effects that'd corrupt the snapshot (carousel advance, `#lcp-bg` fade-out).
- `data-prerendered` HTML attribute — stamped on shipped static files after capture, present for real visitors. Use for logic that should behave differently for served-static vs live-client renders.

`src/main.tsx` uses `createRoot`, not `hydrateRoot`. Tried `hydrateRoot` — fails reliably because `Home`'s route sections are `React.lazy()`+`Suspense`, so first client render always shows fallbacks that mismatch the prerendered snapshot (React errors #418/#423). `hydrateRoot` falls back to full re-render anyway, paying a failed-hydration tax on top. `createRoot` skips straight to the same outcome without the tax.

CSS on prerendered pages MUST stay render-blocking (`fixRenderBlockingCss` in `inject-schemas.mjs`). Beasties computes inline critical CSS from the EMPTY SPA shell before prerender, so it holds no Tailwind layout utilities (`.fixed`/`.pt-20`/`.flex-1` absent). Async-preload CSS on content-full pages = whole page paints unstyled for ~1 RTT then snaps → CLS 0.319 (`#main-content` y 427→0), seen on PSI, invisible on localhost. To reproduce latency-dependent bugs locally: `lighthouse --throttling-method=devtools --throttling.requestLatencyMs=150` — the default simulated throttling never delays real resource arrival, so it hides FOUC/race bugs.

## CLS (biggest lever: Desktop 72→99, Mobile 65→~78)

Root cause was **not** fonts — it was `<Footer>` mounting into a `flex-1` main column before content finished loading, causing a big layout jump. Fixed in `src/App.tsx`: track `firstContentReady` via `MutationObserver` watching `#main-content` for the `[data-page-loader]` marker disappearing, then gate `{firstContentReady && <Footer />}`.

Bugs hit while narrowing this down (don't repeat):
- `mainEl.scrollHeight > 50` — false positive, `<main>` has ~128-144px padding alone.
- `scrollHeight > 300` — still false positive, `<main>` is a flexbox `flex-1` child so `scrollHeight` reflects viewport-stretched space, not real content.
- Fix: added explicit `data-page-loader` attribute to `PageLoader`, check its absence. Deterministic, verified via `PerformanceObserver({type:'layout-shift'})` showing zero shifts.

`src/hooks/useFooterInView.ts` — footer now mounts late, so this hook falls back to a `MutationObserver` on `document.body` if the footer isn't in the DOM yet at mount time.

CSS Grid default `align-items: stretch` also causes gap bugs: a short sidebar column stretches to match a taller one. Fixed on Contact page grid with `lg:items-start`. Same class of bug as a fixed-height dead-space panel found on the product detail page (`ProductSpecsTable.tsx`) — check first for "big gap" visual reports.

## Font CLS

Web font swap causes reflow on load. Metric-matched fallback `@font-face` overrides (`ascent-override`/`descent-override`/`line-gap-override`/`size-adjust`) live in `src/styles/fonts.css`, computed from real `.woff2` OS/2 tables via `fontkit` against Arial/Georgia. Slotted into `tailwind.config.js` `fontFamily.display`/`fontFamily.serif` stacks. Independently correct but was NOT the CLS root cause (that was the Footer race above) — don't assume font fixes alone will fix a CLS score.

## Firebase bundle

`src/App.tsx` — `initAppCheck` is dynamically imported inside the existing idle-callback deferred effect, not a static top-level import. A static import eagerly `modulepreload`s the ~506KB Firebase/Firestore SDK on every page load. Verify via checking `dist/index.html`'s `<link rel="modulepreload">` tags.

Firestore Lite vs full: public paths (`blog.ts` reads, Footer newsletter, `leadsService` writes, `blogGenerator`) use `firebase/firestore/lite` (~30KB gz); only `rfqService` (admin `onSnapshot`) uses full `firebase/firestore` (~108KB gz). `src/lib/firebase.ts` exports `app`, not a `db` — each caller does `getFirestore(app)` from its SDK, so the shared module never drags either SDK in. Never mix both on one page. `blog.ts` must keep its Firestore import dynamic: `App.tsx` idle-prefetches the Blog route chunk on every page, and a static import there put the whole Firestore SDK on `/`. `vite.config.ts` `manualChunks` keeps Lite/full in separate `firebase-*` chunks (name prefix matters for `globIgnores`/`modulePreload`).

## Hero background images

`src/components/TrilogyHeroVideo.tsx` — CSS `background-image` can't use `srcset`, so responsive variant is picked via a `quality` state (`'768' | '1200' | 'full'`), not read inline from `window.innerWidth` at render time. First paint is always the `'768'` tier regardless of real viewport, then upgrades post-mount — must stay viewport-independent on first render so a real client's first paint matches the single fixed-viewport prerender capture (no hydration mismatch).

Chrome's LCP candidate algorithm DOES count CSS `background-image` as a valid LCP candidate — don't assume otherwise.

LCP rules that bit the mobile hero (verified with `PerformanceObserver` + trace `largestContentfulPaint::Candidate` events):
- An image covering the ENTIRE viewport is ignored as a background. `#lcp-bg` at `top:0;height:100svh` was never a candidate on mobile; it now starts below the navbar (`top:80px`, `96px` at lg, to match `main`'s `pt-20 lg:pt-24`). Don't move it back to `top:0`.
- Upscaled images are discounted: size = visible area × min(1, intrinsic px / box px), and a background's box is the whole element (the hero is ~412×1500 on mobile). A later carousel slide with more intrinsic pixels than slide 0 at the same tier becomes a NEW, later LCP. `deal-*` was square (768² vs 768×431) and won at ~12.9s. Keep every slide variant's pixel area ≤ `ship-side`'s at the same tier (equal is fine: a new entry must be strictly larger).
- Images painted under an `opacity:0` ancestor aren't recorded, and a candidate whose node is removed before its frame is presented is dropped. Paint Holding delays that first presentation (~1s quantized in headless), so `createRoot` replacing the snapshot erased the static hero candidate. `PageTransition` therefore skips its opacity-0 entrance on the first prerendered render.
- A `<link rel=preload as=font>` is render-blocking in current Chrome. The injected Barlow 900 preload held mobile FCP until ~2.5s; it was removed (fallback metric overrides cover swap CLS).
- Anything a page injects at runtime during prerender capture gets baked into the static HTML (GTM's `gtm.js`, idle-prefetch `modulepreload`s for ~16 other routes). Guard such code with `__IS_PRERENDERING__`.

## Lenis smooth-scroll gotcha

`SmoothScroll.tsx` runs Lenis on desktop — it hijacks ALL wheel events for page scrolling. Any inner scrollable element (`overflow-y-auto`) is dead to the mouse wheel unless it has the `data-lenis-prevent` attribute. Symptom: "can't scroll" reports on chat widget, admin panels, datasheet tables. Touch devices unaffected (Lenis skipped there).

## Testing gotchas

- PWA service worker (`vite-plugin-pwa`, `generateSW`) aggressively caches old JS bundles across "fresh" test loads. Before testing: `navigator.serviceWorker.getRegistrations()` → unregister, `caches.keys()` → delete. Lighthouse CLI: always add `--chrome-flags="--headless --incognito"`.
- `vite build --mode development` still forces production React — confirmed empirically (identical bundle hash). Don't use this to get unminified output.
- Lighthouse: `--preset=desktop` for desktop runs; check `categories.performance.score`, `audits['largest-contentful-paint']`, `audits['cumulative-layout-shift']`, `audits['layout-shifts']`.

## Status as of last perf pass

Local `pnpm preview`, Lighthouse 12.8, median of 3. Devtools throttling (`requestLatencyMs=150`): mobile 91 (FCP = LCP 2.34s, CLS 0), desktop 91 (LCP 0.59s; Speed Index ~3.9s caps it). Default simulated throttling (PSI-like): mobile 85 (LCP 3.48s), desktop 99 (LCP 0.91s). The LCP element is `#lcp-bg > img` on both. The remaining mobile phase is render delay: render-blocking CSS lands ~1.2s, then the first frame waits for Paint Holding. Next levers: the CSS size (167 KB raw), and Speed Index from `createRoot` replacing the snapshot with the Suspense fallback before Home's chunk resolves.

Lighthouse in headless Chrome presents early frames on a ~1s grid, so FCP/LCP are bimodal (2.34s vs 3.36s) depending on whether CSS arrives before the ~1.34s tick. Use 3+ runs and check FCP clustering before trusting a delta. `--disable-features=PaintHolding` shows the unheld paint time (~1.3–1.5s).

## User preferences

- Concise responses, no padding/no work-summary recaps.
- No emojis unless asked.
- Clickable markdown links for file refs.
- Prefer editing existing files over new ones.

## Agent skills

### Issue tracker

GitHub Issues on `zexc66/trilogy-trading` via `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the root. See `docs/agents/domain.md`.

### Security audit skill (Windows)

`security-audit` (cloudflare/security-audit-skill, in `.agents/skills/security-audit`, pinned in `skills-lock.json`). Its two validator CLIs fail on Windows with "OS no-follow and nonblocking input protection is unavailable". Always run them through the preload shim:

`node -r ./.claude/security-audit-win.cjs .claude/skills/security-audit/validate-findings.cjs <findings.json>` (same for `validate-coverage-ledger.cjs`).

No OS sandbox on this machine (Docker Desktop not running, WSL has no Node), so per the skill's rules target code is never executed during an audit: leads needing execution stay `needs_validation`. Don't edit files inside the skill dir; they are hash-pinned.
