---
name: trilogy-performance-prerender
description: Diagnose or change Trilogy Trading prerendering, LCP/CLS, critical CSS, route loading, images, PWA caching, and deferred Firebase bundles. Use for performance regressions or core web vital optimization.
---

# Trilogy performance and prerender

## Establish a trustworthy baseline

1. Identify the route, locale, viewport, browser, cache/service-worker state, network latency, and CPU throttling. Reproduce the issue before editing.
2. Compare candidate and baseline with identical conditions and multiple runs for noisy metrics. Use a `PerformanceObserver`/trace for layout shifts and LCP candidates when score changes are timing-sensitive.
3. Use realistic network latency. DevTools throttling settings that do not delay real resource arrival may hide FOUC and race conditions. Record the exact command/configuration and results; do not repeat stale Lighthouse numbers from `CLAUDE.md` as current measurements.

## Preserve the render pipeline

- The app prerenders routes with `scripts/prerender.ts` and then injects schemas with `scripts/inject-schemas.mjs`. Check both the generated output and client behavior.
- `window.__IS_PRERENDERING__` applies during Playwright's capture before page JavaScript. `data-prerendered` is on shipped HTML for real visits. They have separate semantics; use the correct one.
- `src/main.tsx` intentionally calls `createRoot`. Lazy route sections and Suspense fallbacks can mismatch snapshots; do not switch to `hydrateRoot` without a route-by-route mismatch reproduction and test.
- Keep stylesheet loading render-blocking on content-full prerender pages. The Vite `criticalCssPlugin` sees the SPA shell before route content; do not assume Beasties extracted Tailwind layout classes used only in captured route content.
- Guard timers, analytics, dynamic import/prefetch, service-worker setup, and DOM injection that could be captured into shipped HTML. Check the final `dist/<route>/index.html`, not only devtools on localhost.
- Keep the explicit `[data-page-loader]` absence signal as the initial real-content readiness check before mounting the footer; `scrollHeight` is unreliable in the flex-stretched main layout.

## Resource and layout performance

- Preserve intentional lazy Firebase imports and separate Firestore Lite from the full realtime SDK. Inspect Vite's output chunks and `dist/index.html` modulepreload hints after changing Firebase imports or `manualChunks`.
- Avoid unnecessary global CSS, new font preloads, third-party scripts, and render-blocking requests. Keep self-hosted fonts and fallback metrics aligned with existing font setup.
- For responsive hero backgrounds, use the existing state-based quality tier; don't select an asset from `window.innerWidth` during render. Check intrinsic pixels against the painted element size and candidate visibility/opacity.
- Reserve stable space for deferred sections and media. Avoid layout shifts caused by late font, image, footer, ad, widget, or animation mounts.
- Remember `content-visibility` can affect content/measurement and `overflow-y-auto` descendants need the documented Lenis scroll handling attribute. Verify interaction, not only paint time.

## Verification and release safety

- Run relevant unit/E2E tests, `pnpm build`, and inspect generated HTML/CSS/modulepreloads. CI sets `SKIP_PRERENDER=1`; that CI build does not replace checking the full postbuild prerender locally.
- Verify mobile and desktop separately; report LCP/CLS/FCP only with measured run conditions and results.
- Do not modify deploy workflows, dispatch jobs, upload production assets, or push a production branch unless explicitly authorized. The checked-in deploy workflow documents Hostinger FTPS; repository metadata also lists a Vercel URL, so verify the deployment owner/configuration for the target domain before release.
