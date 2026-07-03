# Dev Server First-Page-Load Performance Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eliminate the 8–15 s first-page-load delay in `pnpm dev` by pre-bundling heavy dependencies at server startup, warming critical source files before the browser connects, and removing unnecessary cold-transform requests from the JS entry point.

**Architecture:** Three targeted edits, all dev-experience only. `vite.config.ts` gains `optimizeDeps.include` (pre-bundle at startup) and `server.warmup` (pre-transform source files). `src/main.tsx` loses one dynamic import (`react-grab`) and ten inline CSS imports, which move to a dedicated `src/styles/fonts.css`. Production bundle is untouched.

**Tech Stack:** Vite 5.1, React 18, TypeScript, pnpm

## Global Constraints

- Production build (`pnpm build`) must continue to pass with zero new warnings after every task.
- No changes to runtime behaviour — fonts, animations, routing, Firebase, i18n all work identically.
- `optimizeDeps` and `server.warmup` are dev-only Vite config keys; they have no effect on `vite build`.
- Keep the service-worker unregister block in `main.tsx` — only remove the `import("react-grab")` line.

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `vite.config.ts` | Modify | Add `optimizeDeps.include` + `server.warmup` |
| `src/main.tsx` | Modify | Remove `react-grab` import; replace 10 font imports with one |
| `src/styles/fonts.css` | Create | Consolidate all `@fontsource` imports |

---

### Task 1: Add `optimizeDeps.include` and `server.warmup` to `vite.config.ts`

**Files:**
- Modify: `vite.config.ts`

**Interfaces:**
- Produces: pre-bundled vendor chunks for all listed packages; pre-transformed module cache for 7 source files — visible as "optimizing dependencies" on `pnpm dev` startup instead of on first browser request.

- [ ] **Step 1: Open `vite.config.ts` and locate the `defineConfig({})` call**

The file currently has top-level keys: `base`, `plugins`, `resolve`, `build`. You will add two new top-level keys: `optimizeDeps` and `server`. Insert them between `resolve` and `build`.

- [ ] **Step 2: Add `optimizeDeps` block**

Insert after the `resolve` block (after line ~108, before `build:`):

```ts
  optimizeDeps: {
    include: [
      // React core
      'react',
      'react-dom',
      'react-router-dom',
      // Framer Motion — full feature set pre-bundled so domMax is ready instantly
      'framer-motion',
      'motion',
      // Firebase subpaths actually imported by the app
      'firebase/app',
      'firebase/auth',
      'firebase/firestore',
      'firebase/storage',
      'firebase/app-check',
      // i18n
      'i18next',
      'react-i18next',
      'i18next-browser-languagedetector',
      // Smooth scroll
      'lenis',
      // Icons
      'lucide-react',
      // Forms + validation
      'react-hook-form',
      '@hookform/resolvers/zod',
      'zod',
      // Utilities
      'clsx',
      'tailwind-merge',
      'class-variance-authority',
      // Email
      '@emailjs/browser',
      // Head management
      'react-helmet-async',
      // Analytics
      'web-vitals',
    ],
  },
  server: {
    warmup: {
      clientFiles: [
        './src/main.tsx',
        './src/App.tsx',
        './src/pages/Home.tsx',
        './src/components/Navbar.tsx',
        './src/components/Footer.tsx',
        './src/components/CinematicHero.tsx',
        './src/components/SmoothScroll.tsx',
      ],
    },
  },
```

- [ ] **Step 3: Verify the full `vite.config.ts` structure is valid**

The top-level shape should now be:
```ts
export default defineConfig({
  base: '/',
  plugins: [...],
  resolve: { alias: { '@': ... } },
  optimizeDeps: { include: [...] },   // ← new
  server: { warmup: { clientFiles: [...] } },  // ← new
  build: { rollupOptions: { ... } },
})
```

- [ ] **Step 4: Verify production build still passes**

```bash
pnpm build
```

Expected: build completes, no new errors or warnings. The `optimizeDeps` and `server` keys are ignored by `vite build` entirely.

- [ ] **Step 5: Smoke-test dev server startup**

```bash
pnpm dev
```

Expected: terminal shows `Pre-bundling dependencies...` / `✓ N modules transformed` during startup (the deps are now processed here, not on first browser request). Server should be ready within a few seconds.

- [ ] **Step 6: Commit**

```bash
git add vite.config.ts
git commit -m "perf: pre-bundle heavy deps + warmup critical files in dev"
```

---

### Task 2: Remove `react-grab` dynamic import from `src/main.tsx`

**Files:**
- Modify: `src/main.tsx`

**Interfaces:**
- Consumes: nothing from Task 1
- Produces: one fewer cold-transform request on every dev startup

- [ ] **Step 1: Open `src/main.tsx` and find the DEV guard block**

It currently looks like this (around line 10–18):

```ts
if (import.meta.env.DEV) {
  import("react-grab");
  // Unregister any stale PWA service workers left over from production builds —
  // they intercept dev-server requests and serve cached files instead of live code.
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(regs => {
      regs.forEach(r => r.unregister())
    })
  }
}
```

- [ ] **Step 2: Delete the `import("react-grab")` line only**

Result after edit:

```ts
if (import.meta.env.DEV) {
  // Unregister any stale PWA service workers left over from production builds —
  // they intercept dev-server requests and serve cached files instead of live code.
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(regs => {
      regs.forEach(r => r.unregister())
    })
  }
}
```

- [ ] **Step 3: Verify production build still passes**

```bash
pnpm build
```

Expected: clean build. `react-grab` is listed as a devDependency; removing the import has no effect on the prod bundle (it was tree-shaken anyway since the `import.meta.env.DEV` guard evaluates to `false` in prod builds).

- [ ] **Step 4: Commit**

```bash
git add src/main.tsx
git commit -m "perf: remove react-grab dynamic import from dev startup"
```

---

### Task 3: Consolidate `@fontsource` imports into `src/styles/fonts.css`

**Files:**
- Create: `src/styles/fonts.css`
- Modify: `src/main.tsx`

**Interfaces:**
- Consumes: nothing from Tasks 1–2
- Produces: 10 CSS `@import` nodes moved out of the JS module graph into Vite's CSS pipeline, reducing the JS entry-point's direct import count by 9.

- [ ] **Step 1: Create `src/styles/fonts.css`**

Create the file with exactly these contents:

```css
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

- [ ] **Step 2: Open `src/main.tsx` and locate the font import block**

It currently looks like this (around lines 22–35, after the DEV guard, before `import React`):

```ts
// Self-hosted fonts — eliminates Google Fonts preconnect round-trips (~200ms cold)
// Barlow Condensed (display headings): weights 700/800/900
import '@fontsource/barlow-condensed/700.css'
import '@fontsource/barlow-condensed/800.css'
import '@fontsource/barlow-condensed/900.css'
// Figtree (body): variable, covers 300–700
import '@fontsource-variable/figtree/wght.css'
// JetBrains Mono (data/prices): variable, covers 400–600
import '@fontsource-variable/jetbrains-mono/wght.css'
// Bodoni Moda (serif italic accents): upright 400 + italic 400/700
import '@fontsource/bodoni-moda/400.css'
import '@fontsource/bodoni-moda/400-italic.css'
import '@fontsource/bodoni-moda/700-italic.css'
// Noto Sans Arabic (RTL/Arabic text): weights 400/700
import '@fontsource/noto-sans-arabic/400.css'
import '@fontsource/noto-sans-arabic/700.css'
```

- [ ] **Step 3: Replace the 10 individual imports with one**

Replace the entire block above (including the comments) with:

```ts
// Self-hosted fonts — all weights consolidated in fonts.css
import './styles/fonts.css'
```

- [ ] **Step 4: Verify fonts render correctly in dev**

```bash
pnpm dev
```

Open `http://localhost:5173` in a browser. Check:
- Page headings use Barlow Condensed (bold condensed sans-serif)
- Body text uses Figtree (rounded sans-serif)
- Price/data values use JetBrains Mono (monospace)
- No font fallback flash (system font appearing before custom font loads)

- [ ] **Step 5: Verify production build still passes**

```bash
pnpm build
```

Expected: clean build. Font loading in production is unaffected — Vite bundles CSS `@import` chains identically whether they originate from JS imports or CSS imports.

- [ ] **Step 6: Commit**

```bash
git add src/styles/fonts.css src/main.tsx
git commit -m "perf: consolidate @fontsource imports into fonts.css"
```

---

## Verification After All Tasks

- [ ] **Full dev smoke test**

```bash
pnpm dev
```

Open `http://localhost:5173`. Subjectively, the time from browser address bar Enter to first visible paint should be noticeably shorter than before. The terminal should show dependency pre-bundling on startup.

- [ ] **Full production build**

```bash
pnpm build && pnpm preview
```

Open `http://localhost:4173`. Verify the site looks and works identically to before.
