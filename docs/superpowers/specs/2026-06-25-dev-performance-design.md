# Dev Server First-Page-Load Performance

**Date:** 2026-06-25  
**Scope:** Dev experience only — no production bundle changes  
**Problem:** Opening `localhost:5173` takes noticeably long before the page appears

---

## Root Cause

Vite in dev mode transforms modules on-demand. Without pre-bundling hints, every heavy npm package is discovered and transformed *at browser-request time* rather than at server startup. The project's dependency profile makes the first-request waterfall expensive:

| Package | Why it hurts |
|---|---|
| `framer-motion` + `domMax` | ~400 ESM files, eagerly imported in App.tsx |
| `firebase` v12 | 200+ submodules, loaded on Home mount |
| `lucide-react` | Full package walked by Vite even though tree-shaken at build |
| `i18next` / `react-i18next` | Multiple subpackages |
| `lenis` | Dynamic import but fires immediately in SmoothScroll |
| `@fontsource/*` | 10 CSS side-effect imports in the JS entry point |
| `react-grab` | Dev-only dynamic import that fires on every startup |

---

## Changes

### Change 1 — `vite.config.ts`: `optimizeDeps.include` + `server.warmup`

**`optimizeDeps.include`** moves pre-bundling from first browser request to server startup. The terminal shows an "optimizing deps" phase once; after that every pre-bundled package is served as a single cached file.

Packages to include:
- React core: `react`, `react-dom`, `react-router-dom`
- Framer Motion: `framer-motion`, `motion`
- Firebase subpaths: `firebase/app`, `firebase/auth`, `firebase/firestore`, `firebase/storage`, `firebase/app-check`
- i18n: `i18next`, `react-i18next`, `i18next-browser-languagedetector`
- Scroll: `lenis`
- Icons: `lucide-react`
- Forms + validation: `react-hook-form`, `@hookform/resolvers/zod`, `zod`
- Utilities: `clsx`, `tailwind-merge`, `class-variance-authority`
- Email: `@emailjs/browser`
- Head: `react-helmet-async`
- Analytics: `web-vitals`

**`server.warmup.clientFiles`** pre-transforms critical source files before the browser connects:
- `./src/main.tsx`
- `./src/App.tsx`
- `./src/pages/Home.tsx`
- `./src/components/Navbar.tsx`
- `./src/components/Footer.tsx`
- `./src/components/CinematicHero.tsx`
- `./src/components/SmoothScroll.tsx`

**File:** `vite.config.ts` — add two new config keys inside `defineConfig({})`.  
**Risk:** None. These are purely additive dev hints; ignored by `vite build`.

---

### Change 2 — `main.tsx`: Remove `react-grab` dynamic import

Current code in the DEV guard:
```ts
if (import.meta.env.DEV) {
  import("react-grab");  // ← remove this line
  // service worker cleanup stays
}
```

`react-grab` is a drag-scroll debug tool. Its dynamic `import()` fires at module init time, injecting one more cold-transform request into the startup waterfall. Remove the import; keep the service worker unregister block.

**File:** `src/main.tsx` — delete one line.  
**Risk:** None. Pure dev debug utility with no runtime effect on the app.

---

### Change 3 — `main.tsx` / new `src/styles/fonts.css`: Consolidate font imports

Move the 10 `@fontsource` CSS imports out of `main.tsx` into a dedicated `src/styles/fonts.css` file:

```css
/* src/styles/fonts.css */
@import '@fontsource/barlow-condensed/700.css';
@import '@fontsource/barlow-condensed/800.css';
@import '@fontsource/barlow-condensed/900.css';
@import '@fontsource-variable/figtree/wght.css';
@import '@fontsource-variable/jetbrains-mono/wght.css';
@import '@fontsource/bodoni-moda/400.css';
@import '@fontsource/bodoni-moda/400-italic.css';
@import '@fontsource/bodoni-moda/700-italic.css';
@import '@fontsource/noto-sans-arabic/400.css';
@import '@fontsource/noto-sans-arabic/700.css';
```

Replace the 10 individual imports in `main.tsx` with:
```ts
import './styles/fonts.css'
```

Vite processes CSS side-effects through the CSS pipeline (separate from the JS module graph), which is faster and allows it to be included in `server.warmup`. Having 10 JS-graph nodes for font CSS was adding unnecessary depth to the module resolution tree.

**Files:** create `src/styles/fonts.css`, edit `src/main.tsx`.  
**Risk:** None. Net effect is identical — all same fonts, same weights, same load order.

---

## What Does NOT Change

- Production bundle: `optimizeDeps` and `server.warmup` are dev-only; `vite build` is unaffected
- `domMax` loading strategy: kept as-is (eagerly bundled per the existing rationale in App.tsx)
- All animations, routes, components, Firebase config, i18n setup
- `remotion`/`@remotion/player` external exclusion in rollupOptions

---

## Success Criteria

- First page load in dev drops from ~8–15 s to under 3 s (subjective, no formal benchmark)
- No regressions: app still renders correctly, fonts load, animations run, Firebase connects
- `pnpm build` still succeeds with no new warnings

---

## Files Changed

| File | Change |
|---|---|
| `vite.config.ts` | Add `optimizeDeps.include` + `server.warmup` |
| `src/main.tsx` | Remove `import("react-grab")`, replace 10 font imports with `import './styles/fonts.css'` |
| `src/styles/fonts.css` | New file — consolidates all `@fontsource` imports |

