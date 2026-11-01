# ⚡ TRILOGY SUPPLIES — ELITE PERFORMANCE AUDIT
# Stack: React 18 + TypeScript + Vite + Firebase + Framer Motion + Lenis + i18next
# Paste this entire file into Claude Code from the project root

════════════════════════════════════════════════════════════════
 TRILOGY SUPPLIES — FULL PROJECT AUDIT
 Performance Supremacy + Design Quality + Security
════════════════════════════════════════════════════════════════

You are a Staff Engineer + Principal Performance Architect.
This is a real production B2B trading platform for Trilogy Supplies
(trilogytradingllc.com) — a commodity broker in Amman, Jordan
serving MENA and global markets.

Stack: React 18 + TypeScript + Vite + React Router DOM v7
       Framer Motion (domMax) + Lenis smooth scroll
       Tailwind CSS + shadcn/ui + i18next (EN eager, AR lazy)
       Firebase (Auth + Firestore + Storage + App Check)
       PWA (vite-plugin-pwa + workbox) + 28 prerendered routes
       Google Gemini AI chatbot + EmailJS + React Hook Form + Zod

You have 3 active skills. Read them fully before starting.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 ◈ SKILL #1 — FILE READING (ACTIVE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

NEVER blindly `cat` a file. Dispatch by extension:

  .ts / .tsx   → wc -c first. Under 20KB: cat. Over 20KB: head -100 + grep for patterns.
  .json        → jq 'type' first, then jq 'keys' or jq 'length'
  .css         → cat fully (style files are always relevant)
  .md          → cat fully
  unknown      → file <path> then xxd <path> | head -5

For large source files (>300 lines): read top + grep for known anti-patterns.
Always stat before opening unknown files:
  stat -c '%s bytes, %y' <file>

Read only as much as needed. No context flooding.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 ◈ SKILL #2 — FRONTEND DESIGN AUDIT (ACTIVE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Trilogy's design identity is: Navy-dark background + Gold accent.
Token system is defined. Apply this lens to every UI file:

IDENTITY CHECK — is every component true to Navy/Gold identity?
  Core palette:
    navy-950 #050d1a (body bg) → navy-800 #0a1222 (cards)
    gold-400 #d4af37 (primary brand) → gold-500 #b8860b (buttons)
  Flag any component using off-brand colors not in the token system.
  Flag hardcoded hex values instead of CSS variables.

TYPOGRAPHY AUDIT — 5-font system:
  Barlow Condensed (700/800/900) → display only, headlines, big numbers
  Figtree (variable)             → body text everywhere
  Bodoni Moda (400/700 italic)   → decorative quotes only, use sparingly
  JetBrains Mono (variable)      → prices, data, live ticker ONLY
  Noto Sans Arabic (400/700)     → Arabic text only
  Flag: wrong font family for context (e.g. body text in Barlow Condensed)
  Flag: missing font-display: swap or font loading delays

DESIGN PRINCIPLES (Trilogy-specific):
  · Hero = most characteristic thing about B2B commodity trading
    CinematicHero (496 lines) is the flagship — audit it for:
    - Scan line effect: is it GPU-composited? (transform/opacity only)
    - Ken Burns: is it on GPU layer? (will-change: transform)
    - Live prices: are they updating without causing layout reflow?
    - Counters: animating on mount or on viewport entry?
  · Motion: Framer Motion domMax is loaded — is it justified everywhere?
    Flag any component using domMax features it doesn't need.
  · Structure = information. Gold accents should mark real CTAs and data,
    not decoration.

CSS SPECIFICITY TRAPS:
  · Flag selectors canceling each other (especially padding/margin on sections)
  · Flag !important usage (grep all CSS)
  · Flag Tailwind classes conflicting with shadcn/ui component styles
  · Flag RTL (Arabic) styles overriding LTR incorrectly

COPY AUDIT (bilingual — EN + AR):
  · EN: active voice, specific, no filler
  · AR: correct RTL rendering? Noto Sans Arabic applied correctly?
  · i18n keys: are all keys used? Any missing translations in ar.json?
  · Flag any hardcoded English strings in TSX that bypass i18next

Rate every UI module: ⭐⭐⭐⭐⭐ with file:line citations.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 ◈ SKILL #3 — PERFORMANCE ENGINEERING (ACTIVE — PRIMARY FOCUS)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Every finding MUST include: file:line · impact · expected gain · exact fix.
Sort by effort-to-impact ratio. Quick wins first.

── LAYER 1: FRAMER MOTION PERFORMANCE ───────────────────────
(This is the #1 perf risk in this stack — audit deeply)

· domMax import: is it used project-wide or only where needed?
  domMax includes layout + drag — heavy. Flag every component that
  imports from framer-motion but only uses basic animate/variants.
  Fix: split imports — use `m` from "framer-motion" for simple animations,
  reserve domMax for CinematicHero + drag components only.

· Layout animations (layoutId): Navbar uses layoutId indicator.
  BlogCategoryFilter uses layoutId. Are these the only ones?
  Each layoutId registers a listener — audit for stale ones.

· AnimatePresence: is exit animation blocking route transitions?
  PageTransition component — is it deferring heavy mounts?

· Variants defined inside render: any `variants={{ ... }}` inline objects?
  These recreate on every render. Must be defined outside component or useMemo'd.

· will-change abuse: framer-motion auto-applies will-change.
  Too many simultaneously = GPU memory pressure. Check if more than
  5-6 elements have active will-change at the same time.

── LAYER 2: LENIS + SCROLL PERFORMANCE ──────────────────────

· Lenis on mobile: SmoothScroll skips mobile — verify the check is correct.
  Bug risk: if touch detection is wrong, Lenis runs on mobile = janky scroll.
  Check useTouchDevice hook logic.

· scrollMotionValues.ts: scrollY + scrollProgress shared MotionValues.
  Are all consumers using useTransform off these shared values?
  Flag any component creating its own useScroll() instance instead.
  Each useScroll() instance adds a scroll listener — consolidate.

· Lenis RAF loop: is it stopped/destroyed on route change?
  Memory leak risk: LenisContext must cleanup on unmount.

· Scroll-triggered animations: are they using IntersectionObserver
  or scroll position checks? IO is far cheaper than scroll listeners.

── LAYER 3: FIREBASE PERFORMANCE ────────────────────────────

· firebase.ts — lazy getters: are Auth, Firestore, Storage, App Check
  all lazy-initialized? None should import at module load time.
  App Check deferred after first paint — verify this is working.

· Firestore reads:
  - blog.ts CRUD: are queries limited with .limit(N)?
  - Are Firestore listeners (.onSnapshot) cleaned up on unmount?
  - Any queries without indexes? (causes full collection scan)
  - Are RFQ/lead reads paginated or loading all documents?

· Firebase bundle contribution:
  Run: grep -r "from 'firebase'" src/ | grep -v "firebase/app" | sort
  Every firebase/* subpackage adds to bundle. Only import what's used.
  Flag: firebase/storage imported in components that don't upload files.

· App Check: is it deferring correctly?
  It should activate AFTER first contentful paint, not block it.

── LAYER 4: BUNDLE & CODE SPLITTING ─────────────────────────

· Check current chunk sizes:
  npx vite build --mode production 2>/dev/null (if not already built)
  OR: ls -la dist/assets/*.js | sort -k5 -rn | head -20

· Known heavy dependencies to audit:
  - framer-motion (domMax) — is it in vendor chunk or split?
  - @google/genai (Gemini) — TradeDeskWidget is lazy, verify chunk
  - firebase (multiple subpackages) — chunked separately?
  - framer-motion vs `m` — are both being bundled?

· Lazy loading — verify these are actually lazy (dynamic import):
  TradeDeskWidget, MarketNews, PartnersCarousel, SupplyMap,
  CookieBanner, PWAInstallPrompt, AR translation (ar.json)

· Prerender (28 routes): check prerender config in vite.config.ts
  Are all 22 pages + 5 landing pages + /login included?
  Are prerendered pages hydrating correctly (no hydration mismatch)?

· PWA workbox cache: what's in the cache strategy?
  Are Firestore calls cached? (they shouldn't be — stale data risk)
  Are static assets (fonts, images) cached with correct strategy?

── LAYER 5: CINEMATIC HERO PERFORMANCE (496 lines — HIGH RISK) ──

This is the heaviest component. Audit every line.

· Ken Burns effect (6 slides):
  - Uses CSS animation or JS? CSS is correct. JS = jank.
  - transition-property: transform only? Any width/height/top/left = reflow.
  - will-change: transform set? If not, browser can't promote to GPU layer.

· Scan line effect:
  - Implemented with CSS animation? (correct)
  - If JS-driven: must be requestAnimationFrame, must check
    document.hidden (useVisibilityChange hook should stop it)

· Live prices in hero:
  - How are they fetching? Polling? WebSocket?
  - Polling interval: if < 30s on a B2B site, it's too aggressive.
  - Do price updates cause layout reflow? (only update text content,
    never change element dimensions)
  - Are price elements fixed-width to prevent layout shift?

· Counters (animated stats):
  - Triggered by IntersectionObserver? (correct)
  - Triggered on mount? (wrong — animates off-screen)
  - Using requestAnimationFrame for smooth counting?

· RAF-batched CustomCursor: desktop only — verify mobile check.
  RAF loop must cancel on unmount (cancelAnimationFrame).

── LAYER 6: i18n PERFORMANCE ────────────────────────────────

· AR lazy loading: verify ar.json is NOT in the initial bundle.
  Run: grep -r "ar.json" src/ — should only appear in i18n config.

· Missing translations: any key in EN not present in AR = silent fallback.
  Check i18next missingKeyHandler is configured for dev mode.

· RTL switching: when user switches to Arabic, does layout shift?
  dir="rtl" should be on <html>, not on individual components.
  Tailwind RTL: using `rtl:` variant? Or manual mirroring?

· Font loading for Arabic: Noto Sans Arabic self-hosted via @fontsource.
  Is it loaded only when AR locale is active? Or always?
  If always loaded: add it to the lazy AR bundle.

── LAYER 7: SEO + PRERENDER HEALTH ──────────────────────────

· 5 SEO landing pages — audit each for:
  - Unique title + description (no duplicate meta)
  - Correct hreflang for EN/AR
  - JSON-LD structured data (useStructuredData hook) — valid schema?
  - First meaningful content visible without JS?

· Web Vitals (analytics.ts reports CLS, INP, LCP, FCP, TTFB):
  - CLS risk: LiveTicker shifting layout on load?
  - LCP: what is the LCP element on Home? Is it preloaded?
  - INP: any long tasks blocking interaction?

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 PHASE 1 — RAPID RECON (run all before analyzing)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

```bash
# ── PROJECT SHAPE ──────────────────────────────────────────
find src -type f | sort
echo "=== Total source files:"; find src -type f | wc -l

# ── BUNDLE OUTPUT ──────────────────────────────────────────
echo "=== Built chunk sizes (largest first):"
ls -la dist/assets/*.js 2>/dev/null | sort -k5 -rn | head -20
du -sh dist/ 2>/dev/null

# ── FRAMER MOTION — domMax vs light import ─────────────────
echo "=== All framer-motion imports:"
grep -rn "from 'framer-motion'" src/ | sort

echo "=== Components using domMax:"
grep -rn "domMax\|LazyMotion\|MotionConfig" src/

echo "=== Inline variant objects (perf risk):"
grep -rn "variants={{" src/

# ── FIREBASE IMPORTS ───────────────────────────────────────
echo "=== All Firebase imports:"
grep -rn "from 'firebase/" src/ | sort

echo "=== Firebase onSnapshot listeners:"
grep -rn "onSnapshot" src/

echo "=== Firestore queries without .limit:"
grep -rn "\.collection\|getDocs\|query(" src/ | grep -v "\.limit"

# ── SCROLL PERFORMANCE ─────────────────────────────────────
echo "=== useScroll instances (should be 1 via scrollMotionValues):"
grep -rn "useScroll(" src/

echo "=== scroll event listeners (should be 0 — use Lenis/MotionValues):"
grep -rn "addEventListener.*scroll\|window.scrollY" src/

# ── LAZY LOADING VERIFICATION ──────────────────────────────
echo "=== Lazy imports (dynamic):"
grep -rn "lazy(\|import(" src/ | grep -v node_modules | grep -v ".test."

echo "=== Heavy components — are they lazy?"
grep -rn "TradeDeskWidget\|MarketNews\|PartnersCarousel\|SupplyMap\|CookieBanner\|PWAInstallPrompt" src/pages/ src/components/

# ── i18n HEALTH ────────────────────────────────────────────
echo "=== Hardcoded English strings bypassing i18n:"
grep -rn '"[A-Z][a-z].*"' src/components/ --include="*.tsx" | grep -v "className\|id=\|type=\|key=\|placeholder\|aria-\|rel=\|href=" | head -30

echo "=== AR json loaded eagerly? (should NOT appear in main imports):"
grep -rn "ar.json" src/

# ── CSS HEALTH ─────────────────────────────────────────────
echo "=== !important abuse:"
grep -rn "!important" src/styles/ src/components/

echo "=== Hardcoded hex colors (should use CSS vars):"
grep -rn "#[0-9a-fA-F]\{3,6\}" src/components/ --include="*.tsx" | grep -v "//\|test\|color-" | head -20

# ── ANIMATION SAFETY ───────────────────────────────────────
echo "=== CSS animations using top/left/width/height (should be transform/opacity):"
grep -rn "animate.*top\|animate.*left\|animate.*width\|animate.*height" src/ | grep -v "//\|test"

echo "=== will-change declarations:"
grep -rn "will-change" src/styles/ src/components/

echo "=== requestAnimationFrame cleanup (cancelAnimationFrame present?):"
grep -rn "requestAnimationFrame\|cancelAnimationFrame" src/

# ── CINEMATIC HERO DEEP SCAN ───────────────────────────────
echo "=== CinematicHero — price update mechanism:"
grep -n "setInterval\|setTimeout\|fetch\|onSnapshot\|WebSocket" src/components/CinematicHero.tsx 2>/dev/null

echo "=== CinematicHero — IntersectionObserver for counters:"
grep -n "IntersectionObserver\|useInView\|whileInView" src/components/CinematicHero.tsx 2>/dev/null

# ── SECURITY ───────────────────────────────────────────────
echo "=== Exposed API keys / secrets:"
grep -rn "apiKey\|GEMINI\|EMAILJS\|FIREBASE\|API_KEY" src/ | grep -v "process.env\|import.meta.env\|//\|\.env"

echo "=== .env files in project:"
find . -name ".env*" | grep -v node_modules | grep -v ".git"

echo "=== Firebase rules files:"
find . -name "firestore.rules" -o -name "storage.rules" | grep -v node_modules

# ── MEMORY LEAKS ───────────────────────────────────────────
echo "=== Event listeners without cleanup:"
grep -rn "addEventListener" src/ | grep -v "//\|test" | head -20

echo "=== setInterval without clearInterval:"
grep -rn "setInterval" src/ | grep -v "clearInterval\|//\|test"

echo "=== Lenis destroy on unmount:"
grep -rn "lenis.*destroy\|destroy.*lenis" src/

# ── TEST COVERAGE ──────────────────────────────────────────
echo "=== Test files:"
find src -name "*.test.*" -o -name "*.spec.*" | grep -v node_modules
echo "=== Total:"; find src -name "*.test.*" -o -name "*.spec.*" | wc -l

# ── DEPENDENCIES ───────────────────────────────────────────
cat package.json
npx npm-check-updates 2>/dev/null | head -30
```

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 PHASE 2 — DEEP FILE AUDIT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Read these files in this order (use Skill #1 dispatch rules):

PRIORITY 1 — Performance critical (read fully):
  src/components/CinematicHero.tsx       ← 496 lines, heaviest component
  src/lib/scrollMotionValues.ts          ← shared scroll values
  src/contexts/LenisContext.tsx          ← scroll lifecycle
  src/hooks/useTouchDevice.ts            ← mobile detection (Lenis safety)
  src/lib/firebase.ts                    ← lazy init verification
  src/lib/blog.ts                        ← Firestore queries
  vite.config.ts                         ← build + prerender config
  src/main.tsx                           ← entry point, bundle root

PRIORITY 2 — Design + i18n (read fully):
  src/styles/globals.css                 ← token system, check CSS vars
  src/components/Navbar.tsx              ← layoutId animation
  src/components/TrilogyHeroVideo.tsx    ← Ken Burns implementation
  src/components/LiveTicker.tsx          ← CLS risk
  src/i18n/en.json                       ← key inventory
  src/i18n/ar.json                       ← completeness vs EN

PRIORITY 3 — Audit these by pattern scan (use grep, not full read):
  src/components/ (all .tsx)             ← variant inline objects, hardcoded colors
  src/pages/ (all .tsx)                  ← lazy imports, SEO component usage
  src/pages/landing/ (all .tsx)          ← duplicate meta risk

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 PHASE 3 — OUTPUT: TRILOGY AUDIT REPORT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Save as AUDIT_REPORT.md in project root. Use this exact structure:

════════════════════════════════════════════════════════════════

# 🏆 TRILOGY SUPPLIES — ELITE AUDIT REPORT

**Date:** [today]
**Project:** Trilogy Supplies — trilogytradingllc.com
**Stack:** React 18 + TypeScript + Vite + Firebase + Framer Motion + Lenis
**Skills:** File Reading ✅ | Frontend Design ✅ | Performance Engineering ✅

---

## 🎯 EXECUTIVE SUMMARY

[5 sentences: overall health · biggest perf bottleneck with file:line ·
biggest quick win · security posture · one thing that's done really well]

**Overall Score: XX / 100**
**Performance Score: XX / 70** ← weighted 70% of total

| Dimension | Score | Status |
|---|---|---|
| ⚡ Framer Motion Perf | X/10 | 🔴/🟡/🟢 |
| 📜 Lenis + Scroll | X/10 | 🔴/🟡/🟢 |
| 🔥 Firebase | X/10 | 🔴/🟡/🟢 |
| 📦 Bundle + Code Split | X/10 | 🔴/🟡/🟢 |
| 🎬 CinematicHero | X/10 | 🔴/🟡/🟢 |
| 🌍 i18n + RTL | X/10 | 🔴/🟡/🟢 |
| 🔍 SEO + Prerender | X/10 | 🔴/🟡/🟢 |
| 🎨 Design System | X/10 | 🔴/🟡/🟢 |
| 🔐 Security | X/10 | 🔴/🟡/🟢 |
| 🧪 Test Coverage | X/10 | 🔴/🟡/🟢 |

---

## 🔴 CRITICAL — Fix Today

> **[PERF]** `src/components/Example.tsx:42`
> **What:** [exact problem]
> **Impact:** [production consequence]
> **Fix:**
> ```tsx
> // Before
> ...
> // After
> ```
> **Expected gain:** ~X% improvement in [LCP / bundle size / render time]

[Repeat for every critical issue found]

---

## 🟡 HIGH PRIORITY — This Sprint

[Same format. Minimum 5 items.]

---

## 🟢 IMPROVEMENTS — Next Sprint

[Same format. Minimum 5 items.]

---

## ⚡ FRAMER MOTION OPTIMIZATION PLAN

| Component | Current Import | Correct Import | Bundle Saving |
|---|---|---|---|
| CinematicHero | domMax | domMax ✅ (justified) | — |
| [ComponentX] | domMax | `m` from framer-motion | ~X KB |
...

**Recommended split strategy:**
```tsx
// Only CinematicHero, drag components use LazyMotion + domMax
// All others:
import { m, AnimatePresence } from 'framer-motion'
// instead of:
import { motion, AnimatePresence } from 'framer-motion'
```

---

## 📦 BUNDLE ANALYSIS

**Current total:** X KB / X MB

| Chunk | Size | Issue | Fix | Saving |
|---|---|---|---|---|
| main | X KB | [finding] | [fix] | X KB |
| vendor | X KB | [finding] | [fix] | X KB |
| framer-motion | X KB | domMax everywhere | Split imports | ~X KB |
| firebase | X KB | [finding] | [fix] | X KB |

**Verified lazy components:**
- [ ] TradeDeskWidget (Gemini) — lazy? ✅/❌
- [ ] MarketNews — lazy? ✅/❌
- [ ] PartnersCarousel — lazy? ✅/❌
- [ ] SupplyMap — lazy? ✅/❌
- [ ] CookieBanner — lazy? ✅/❌
- [ ] PWAInstallPrompt — lazy? ✅/❌
- [ ] ar.json — lazy? ✅/❌

---

## 🎬 CINEMATIC HERO AUDIT (496 lines)

**Ken Burns (6 slides):**
- GPU composited? ✅/❌ — [finding]
- will-change: transform set? ✅/❌ — [finding]
- Animation property (transform only)? ✅/❌ — [finding]

**Scan line effect:**
- CSS-driven? ✅/❌ — [finding]
- Paused when tab hidden? ✅/❌ — [finding]

**Live prices:**
- Update mechanism: [polling/websocket/firebase] — interval: [Xs]
- Causes layout reflow? ✅/❌ — [finding]
- Fixed-width containers? ✅/❌ — [finding]

**Counters:**
- IntersectionObserver triggered? ✅/❌ — [finding]
- RAF-based animation? ✅/❌ — [finding]

**Overall CinematicHero score:** X/10
**Specific fixes:**
[file:line · issue · exact fix for each problem]

---

## 🔥 FIREBASE AUDIT

**Lazy initialization:** ✅/❌
**App Check deferred:** ✅/❌

**Firestore query issues:**
| File:Line | Query | Problem | Fix |
|---|---|---|---|
| `src/lib/blog.ts:XX` | getDocs(collection) | No .limit() | Add .limit(10) |
...

**onSnapshot leaks:**
[List every onSnapshot without verified cleanup]

**Bundle contributions:**
```
firebase/app:       X KB
firebase/auth:      X KB
firebase/firestore: X KB
firebase/storage:   X KB
firebase/app-check: X KB
Total:              X KB
```
Unused imports: [list any firebase/* imported but not needed in that file]

---

## 🌍 i18n + RTL AUDIT

**AR bundle status:** Lazy ✅/❌ (in initial bundle = ❌)
**Translation completeness:** X% (X keys in EN, X keys in AR)
**Missing AR translations:**
[list keys present in en.json but missing in ar.json]

**Hardcoded strings bypassing i18n:**
[file:line · string · fix]

**RTL layout issues:**
[Any dir/flex/margin/padding issues when switching to Arabic]

---

## 🔍 SEO + PRERENDER AUDIT

**Prerender coverage:** X / 28 routes
**Missing from prerender:**
[list any routes not prerendered]

**Landing page meta audit:**
| Page | Title unique? | Desc unique? | JSON-LD valid? | hreflang? |
|---|---|---|---|---|
| /buy-urea-jordan | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ |
| /steel-rebar-supplier-mena | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ |
| /dap-fertilizer-supplier | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ |
| /hdpe-supplier-mena | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ |
| /commodity-broker-jordan | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ |

**Web Vitals predictions:**
- LCP: [what element, estimated time, fix if slow]
- CLS: [LiveTicker or fonts causing shift?]
- INP: [any long tasks blocking first interaction?]

---

## 🎨 DESIGN SYSTEM AUDIT [Skill #2]

**Brand token compliance:** X/10
**Hardcoded colors found:**
[file:line · hardcoded value · correct CSS var]

**Font usage violations:**
[file:line · wrong font · correct font]

**Off-brand component:**
[file:line · what's wrong · fix]

**CSS specificity conflicts:**
[selector A vs B · file · property · fix]

---

## 🔐 SECURITY AUDIT

| Severity | Finding | File:Line | Fix |
|---|---|---|---|
| 🔴 CRITICAL | [finding] | [file:line] | [fix] |
| 🟡 HIGH | [finding] | [file:line] | [fix] |

**Firestore rules:** [reviewed? permissive? gaps?]
**Storage rules:** [reviewed? permissive? gaps?]
**App Check:** Deferred correctly? ✅/❌
**Gemini API key:** In env var only? ✅/❌
**EmailJS keys:** In env var only? ✅/❌

---

## 🧹 QUICK WINS (< 30 min each)

| # | File:Line | Change | Time | Gain |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |
| 7 | | | | |
| 8 | | | | |
| 9 | | | | |
| 10 | | | | |

---

## 🗺️ PERFORMANCE ROADMAP

### Week 1 — Critical (do now)
- [ ] [specific task with file + expected gain]
- [ ] [specific task with file + expected gain]
- [ ] [specific task with file + expected gain]

### Week 2–3 — Bundle + Caching
- [ ] Split Framer Motion imports — estimated saving: ~X KB
- [ ] [specific Firebase optimization]
- [ ] [specific lazy loading fix]

### Month 2 — Architecture
- [ ] [larger structural improvement with rationale]
- [ ] [SEO/prerender improvement]

---

## 💡 TOP 3 ARCHITECTURAL RECOMMENDATIONS

1. **[Title]**
   Why: [rationale specific to Trilogy's B2B use case]
   How: [concrete implementation]
   Trade-off: [what you give up]
   Impact: [perf/scale/SEO gain]

2. **[Title]** ...

3. **[Title]** ...

---

*Trilogy Supplies — Elite Audit Report*
*Skills: File Reading ✅ · Frontend Design ✅ · Performance Engineering ✅*

════════════════════════════════════════════════════════════════

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 EXECUTION RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Run ALL Phase 1 commands before writing a single finding
2. Use Skill #1 dispatch rules for every file you open
3. Apply Skill #2 to every .tsx/.css file — flag off-brand patterns
4. Apply Skill #3 to every file — performance is 70% of the score
5. CinematicHero.tsx (496 lines) gets its own dedicated section
6. Every finding: file:line · impact · exact code fix
7. Performance score is PRIMARY — weighted 70% of total
8. Save as AUDIT_REPORT.md in project root when done
9. If a file doesn't exist where expected, note it — it may be missing
10. Do not stop until all 10 dimensions are covered with real findings
