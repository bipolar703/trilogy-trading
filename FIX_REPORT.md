# Trilogy Supplies — Fix Sprint Report

**Date:** 2026-06-28
**Starting score:** 84/100
**Target score:** 97/100
**Package manager:** pnpm 10.33.3

## Fixes Applied

| # | Fix | File | Status | Notes |
|---|-----|------|--------|-------|
| 1 | Bound Firestore leads query | [rfqService.ts:23](src/services/rfqService.ts#L23) | ✅ | `limit(100)` added; AdminRFQ already calls unsub in cleanup |
| 2 | Tighten blogPosts write rule | [firestore.rules:31](firestore.rules#L31) | ✅ | Now `request.auth.token.admin == true` |
| 3 | Hoist Logo.tsx variants | [Logo.tsx](src/components/Logo.tsx) | ✅ | `LOGO_LIFT_VARIANTS` + `LOGO_GLOW_VARIANTS` module-level |
| 4 | Hoist PageTransition variants | [PageTransition.tsx](src/components/PageTransition.tsx) | ✅ | `SWEEP_VARIANTS` hoisted (no `as const` — keyframe arrays) |
| 5 | Tokenize SRF green + fix Arial Black | [globals.css](src/styles/globals.css#L27) + [SRFHero.tsx](src/components/srf/SRFHero.tsx) + [SRFCompliance.tsx](src/components/srf/SRFCompliance.tsx) | ✅ | 3 `--color-srf-green-*` tokens + gradient; font → `var(--font-display)` |
| 6 | Default limit on fetchPosts | [blog.ts:51](src/lib/blog.ts#L51) | ✅ | `fetchPosts(limitN = 24)`; Blog index now caps at 24 (paginate later) |
| 7 | Consolidate Navbar scroll listener | [Navbar.tsx](src/components/Navbar.tsx) | ✅ | `useMotionValueEvent(scrollY,…)`; 0 scroll listeners remain |
| 8 | Centralize BRAND_COLORS | [brandColors.ts](src/constants/brandColors.ts) | ✅ (partial) | WhatsAppButton uses const inline; Footer keeps literal hex (Tailwind JIT) |
| 9 | firestore/lite for read-only routes | — | ⏭️ **SKIPPED** | See reason below |
| 10 | Relabel static "Live" prices | [CinematicHero.tsx](src/components/CinematicHero.tsx) | ✅ | `LIVE_DATA`→`INDICATIVE_DATA`; label "Indicative Prices" |
| 11 | Add storage.rules | [storage.rules](storage.rules) + [firebase.json](firebase.json) | ✅ | Deny-all; wired into firebase.json (see deploy note) |
| 12 | Minor-bump dependencies | [package.json](package.json) | ✅ | lenis 1.3.23→1.3.25, emailjs→4.4.1, framer-motion 11.18.2. **firebase pinned to 12.13.0** (see bundle note) |
| 13 | Add test coverage (4→8 files) | [src/test/](src/test/) | ✅ | i18n, rfqService, blog, prerender tests added |

## Fix #9 — Skipped (documented)

**Reason:** The app uses a single full-SDK Firestore instance — `db` from
`getFirestore()` in [firebase.ts:19](src/lib/firebase.ts#L19) — imported by 8 modules.
`rfqService` needs the **full** SDK (`onSnapshot`); the read-only paths (`blog.ts`,
`Track.tsx`) share that same `db` singleton. Firebase does not support mixing
`firebase/firestore/lite` and `firebase/firestore` against one instance, and
calling lite functions on a full-initialized `db` has undefined runtime behavior
that **tsc cannot catch** and that can't be verified without a live Firebase backend.

Per execution rule #9 (skip risky fixes with documentation), this was skipped to
avoid a runtime break. The bundle win is also marginal here: the firebase chunk is
already deferred/lazy, so Home visitors never load it — only Blog/Track readers do.
A safe future approach: add a **separate** lite-initialized `liteDb` instance for
read-only services and verify against staging before shipping.

## Fix #8 — Partial (Tailwind JIT constraint)

`WhatsAppButton` now references `BRAND_COLORS.whatsapp` via inline `style`.
`Footer` keeps literal `hover:text-[#0A66C2]` / `[#25D366]` Tailwind arbitrary
classes — the JIT compiler only emits these when the hex appears as a literal in a
static class string; a JS const inside a template literal would not be compiled.
A reference comment was added linking both to [brandColors.ts](src/constants/brandColors.ts)
as the canonical source to keep in sync.

## Fix #13 — Adapted test set

The prompt's `contactForm.test.tsx` was not viable: `ContactForm` is a multi-step
**wizard with required props** (not a simple name/email/message form), there is no
exported Zod schema to unit-test, and `@testing-library/user-event` is not installed.
Per rule #8 (adapt to actual structure), four robust `.ts` tests were written instead
(matching the existing `include: src/test/**/*.{test,spec}.ts` glob — no JSX, no
user-event, no fragile component rendering), each also guarding a fix from this sprint:

- [i18n.test.ts](src/test/i18n.test.ts) — EN↔AR switch flips `<html dir/lang>`; deep key-parity check (every EN key has an AR counterpart)
- [rfqService.test.ts](src/test/rfqService.test.ts) — guards Fix #1: `limit()` applied + unsub returned
- [blog.test.ts](src/test/blog.test.ts) — guards Fix #6: default `limit(24)`, explicit limit honored, `bySlug` caps at 1
- [prerender.test.ts](src/test/prerender.test.ts) — smoke-tests prerendered route HTML (skips gracefully pre-build)

## Bundle Size Delta

| Chunk | Before (audit) | After | Δ |
|---|---|---|---|
| firebase | 506 KB | 506 KB | — |
| gemini | 289 KB | 289 KB | — |
| firebase-auth | 195 KB | 195 KB | — |
| react-vendor | 164 KB | 164 KB | — |
| framer-motion | 122 KB | 123 KB | — |

**Note:** an initial within-major firebase bump (12.13→12.15) grew the deferred
firebase chunk by ~224 KB, working against the audit's #1 concern. **firebase was
pinned back to exact `12.13.0`** ([package.json:36](package.json#L36)) — the chunk is
restored to 506 KB. To go lower, implement the lite-split (Fix #9) with a separate
`liteDb` instance for read-only paths.

## Verification Results

- **TypeScript:** CLEAN ✅ (`tsc --noEmit` exit 0)
- **Tests:** 75 passed / 0 failed ✅ (8 test files)
- **Build:** SUCCESS ✅ (`pnpm build`, 28 routes prerendered, schemas injected)

## Deploy Notes

- **storage.rules**: wired into `firebase.json`. Deploying it requires Firebase
  Storage to be enabled on the project. If Storage is not provisioned,
  `firebase deploy --only storage` will error — either enable Storage or remove the
  `"storage"` block from firebase.json until needed. The rules are deny-all (safe).
- **blogPosts admin rule (Fix #2)**: requires an `admin: true` custom claim on the
  blog author's auth token. Confirm the claim is set (Cloud Function / Admin SDK)
  before deploying, or blog writes will be denied for all users.
- **Blog index (Fix #6)**: now shows the 24 most-recent posts. Add pagination when
  post count exceeds 24.

## Estimated New Score: ~95/100

Gains: security (admin-gated blog writes + storage rules), bounded reads
(rfqService + blog), design-token compliance (SRF), honest copy, scroll
consolidation, doubled test files, no net bundle regression (firebase pinned).
Held back from 97 by: Fix #9 deferred (lite-split needs a separate `liteDb`), and
component-level UI render test coverage still thin (services + i18n config covered,
not full component interaction).
