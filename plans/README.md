# Animation plans

Written by `improve-animations`. Each plan is self-contained. Execute with any agent, or `improve-animations execute <plan>`.

| # | Title | Severity | Status |
|---|---|---|---|
| [001](001-hero-counter-no-reset.md) | Stop hero stat counters resetting to 0 on prerendered loads | HIGH | DONE (code; feel check pending) |

## Execution order

1. 001: no dependencies.

## Audited but not planned (hero audit, commit b36fbfc)

Available on request. Ask for `improve-animations plan <description>`:

- **Ken Burns dies after first cycle** (MEDIUM): `src/components/TrilogyHeroVideo.tsx:46,104,111-123`. The `forwards` keyframe runs on mount, not on activation, so slide 1 zooms while invisible and every slide is frozen at `scale(1.12)` from the second cycle.
- **Reduced motion ignored in hero** (MEDIUM): no `MotionConfig`; the ScanLine sweep and the `y:16` slide-ins run for reduced-motion users.
- **Intro cascade replays on every SPA return to `/`** (MEDIUM): `src/components/CinematicHero.tsx:233-251`. CTAs are hidden for ~1.75s each time.
- **Framer `x`/`y`/`scale` shorthands** (LOW): main-thread animation. Take a 4× CPU-throttle trace before acting.
- **CTA hover/press** (LOW): `hover:scale-105` isn't gated to hover-capable devices, `active:scale-95` is strong, and the secondary CTA has no press feedback.
- **Easing literal `[0.16, 1, 0.3, 1]` repeated 76× in 28 files** (LOW): consolidate into one exported const. Repo-wide.
