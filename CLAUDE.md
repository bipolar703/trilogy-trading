# Trilogy Starter — Project Notes

React 18 + TypeScript + Vite + Firebase (Auth, Firestore, Functions, App Check) B2B commodity trading site.

## Prerendering

Static prerender via Playwright (`scripts/prerender.ts`) captures 28 routes to `dist/<route>/index.html`, then `scripts/inject-schemas.mjs` post-processes.

Two separate prerender flags — don't conflate:
- `window.__IS_PRERENDERING__` — true only during the Playwright capture visit itself, before page JS runs. Use to suppress side effects that'd corrupt the snapshot (carousel advance, `#lcp-bg` fade-out).
- `data-prerendered` HTML attribute — stamped on shipped static files after capture, present for real visitors. Use for logic that should behave differently for served-static vs live-client renders.

`src/main.tsx` uses `createRoot`, not `hydrateRoot`. Tried `hydrateRoot` — fails reliably because `Home`'s route sections are `React.lazy()`+`Suspense`, so first client render always shows fallbacks that mismatch the prerendered snapshot (React errors #418/#423). `hydrateRoot` falls back to full re-render anyway, paying a failed-hydration tax on top. `createRoot` skips straight to the same outcome without the tax.

CSS on prerendered pages MUST stay render-blocking (`fixRenderBlockingCss` in `inject-schemas.mjs`). Beasties computes inline critical CSS from the EMPTY SPA shell before prerender, so it holds no Tailwind layout utilities (`.fixed`/`.pt-20`/`.flex-1` absent). Async-preload CSS on content-full pages = whole page paints unstyled for ~1 RTT then snaps → CLS 0.319 (`#main-content` y 427→0), seen on PSI, invisible on localhost. To reproduce latency-dependent bugs locally: `lighthouse --throttling-method=devtools --throttling.requestLatencyMs=150` — the default simulated throttling never delays real resource arrival, so it hides FOUC/race bugs.

## Tailwind 4

CSS-first config: no `tailwind.config.js`/PostCSS; `@tailwindcss/vite` + `@theme` in `src/styles/globals.css`. Gotchas hit during the v3→v4 upgrade (verified by per-element computed-style diff of 7 routes × 390/1440):
- Plain CSS after the Tailwind import must stay in `@layer utilities` (v3 emitted it after utilities). Unlayered CSS beats every layer regardless of specificity. Exception: overrides of third-party unlayered CSS (`#nprogress`) must stay unlayered.
- `space-y-*`/`divide-*` now style all-but-last children via `:where()` (zero specificity): child `mt-*`/`mb-*` now win, a `display:none` last child leaves a trailing gap, and an inline/inline-flex first child absorbs the gap into its line box (visible under RTL `line-height: 1.9`). Prefer `flex flex-col gap-*` or a block wrapper.
- An unprefixed `leading-*` now beats a responsive `md:text-*` line-height. Where v3 parity matters use `md:text-xl/7`.
- `--text-*--line-height` are pinned to v3's rem values: v4's unitless ratios grew Arabic text under the RTL `font-size: 1.0125em` override.
- v4 `space-x`/`divide-x` use logical properties, so don't add `rtl:*-reverse`.

## CLS (biggest lever: Desktop 72→99, Mobile 65→~78)

Root cause was **not** fonts — it was `<Footer>` mounting into a `flex-1` main column before content finished loading, causing a big layout jump. Fixed in `src/App.tsx`: track `firstContentReady` via `MutationObserver` watching `#main-content` for the `[data-page-loader]` marker disappearing, then gate `{firstContentReady && <Footer />}`.

Bugs hit while narrowing this down (don't repeat):
- `mainEl.scrollHeight > 50` — false positive, `<main>` has ~128-144px padding alone.
- `scrollHeight > 300` — still false positive, `<main>` is a flexbox `flex-1` child so `scrollHeight` reflects viewport-stretched space, not real content.
- Fix: added explicit `data-page-loader` attribute to `PageLoader`, check its absence. Deterministic, verified via `PerformanceObserver({type:'layout-shift'})` showing zero shifts.

`src/hooks/useFooterInView.ts` — footer now mounts late, so this hook falls back to a `MutationObserver` on `document.body` if the footer isn't in the DOM yet at mount time.

CSS Grid default `align-items: stretch` also causes gap bugs: a short sidebar column stretches to match a taller one. Fixed on Contact page grid with `lg:items-start`. Same class of bug as a fixed-height dead-space panel found on the product detail page (`ProductSpecsTable.tsx`) — check first for "big gap" visual reports.

## Font CLS

Web font swap causes reflow on load. Metric-matched fallback `@font-face` overrides (`ascent-override`/`descent-override`/`line-gap-override`/`size-adjust`) live in `src/styles/fonts.css`, computed from real `.woff2` OS/2 tables via `fontkit` against Arial/Georgia. Slotted into the `--font-display`/`--font-serif` stacks in the `@theme` block of `src/styles/globals.css` (before the Tailwind 4 upgrade a duplicate `:root --font-display` without the fallback shadowed it, so it was never actually applied). Independently correct but was NOT the CLS root cause (that was the Footer race above) — don't assume font fixes alone will fix a CLS score.

## Firebase bundle

`src/App.tsx` — `initAppCheck` is dynamically imported inside the existing idle-callback deferred effect, not a static top-level import. A static import eagerly `modulepreload`s the ~506KB Firebase/Firestore SDK on every page load. Verify via checking `dist/index.html`'s `<link rel="modulepreload">` tags.

## Hero background images

`src/components/TrilogyHeroVideo.tsx` — CSS `background-image` can't use `srcset`, so responsive variant is picked via a `quality` state (`'768' | '1200' | 'full'`), not read inline from `window.innerWidth` at render time. First paint is always the `'768'` tier regardless of real viewport, then upgrades post-mount — must stay viewport-independent on first render so a real client's first paint matches the single fixed-viewport prerender capture (no hydration mismatch).

Chrome's LCP candidate algorithm DOES count CSS `background-image` as a valid LCP candidate — don't assume otherwise.

## Lenis smooth-scroll gotcha

`SmoothScroll.tsx` runs Lenis on desktop — it hijacks ALL wheel events for page scrolling. Any inner scrollable element (`overflow-y-auto`) is dead to the mouse wheel unless it has the `data-lenis-prevent` attribute. Symptom: "can't scroll" reports on chat widget, admin panels, datasheet tables. Touch devices unaffected (Lenis skipped there).

## Testing gotchas

- PWA service worker (`vite-plugin-pwa`, `generateSW`) aggressively caches old JS bundles across "fresh" test loads. Before testing: `navigator.serviceWorker.getRegistrations()` → unregister, `caches.keys()` → delete. Lighthouse CLI: always add `--chrome-flags="--headless --incognito"`.
- `vite build --mode development` still forces production React — confirmed empirically (identical bundle hash). Don't use this to get unminified output.
- Lighthouse: `--preset=desktop` for desktop runs; check `categories.performance.score`, `audits['largest-contentful-paint']`, `audits['cumulative-layout-shift']`, `audits['layout-shifts']`.

## Status as of last perf pass

Desktop Lighthouse: 99 (LCP 0.8s, CLS 0, TBT 10ms). Mobile: 72-78 (LCP ~4.4-4.5s, CLS 0). Mobile LCP still above target — tried deferring the first hero slide's own render to stop it competing with `index.html`'s static `#lcp-bg` placeholder for the LCP timestamp, no measurable improvement across 3 runs (78→72→74, noise), reverted. Needs dedicated follow-up if mobile perf work resumes.

## User preferences

- Concise responses, no padding/no work-summary recaps.
- No emojis unless asked.
- Clickable markdown links for file refs.
- Prefer editing existing files over new ones.
