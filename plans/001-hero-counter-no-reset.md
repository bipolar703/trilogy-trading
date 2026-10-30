# 001 — Stop hero stat counters resetting to 0 on prerendered loads

- **Status**: DONE (code applied; production-build feel check pending)
- **Commit**: b36fbfc (working tree also contains uncommitted hero edits that introduced the `STATS` const. Line numbers below match that working tree)
- **Severity**: HIGH
- **Category**: Missed opportunities / jarring state change (+ Accessibility)
- **Estimated scope**: 1 file (`src/components/CinematicHero.tsx`), ~6 lines inside one component

## Problem

The homepage is prerendered. The shipped static HTML already contains the
final stat values ("5", "40+", "10+"). `src/main.tsx` uses `createRoot` (not
`hydrateRoot`), so when JS loads, React throws away that DOM and renders
fresh. `CinematicHero` starts at `phase = 4` for prerendered pages
(`IS_PRERENDERED`), so `LiveNumber` mounts immediately, and its first render
is always `0`:

```tsx
/* src/components/CinematicHero.tsx:45-68 — current */
const LiveNumber = memo(function LiveNumber({ to, prefix = '', suffix = '' }: { to: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const val = useMotionValue(0)
  const [announced, setAnnounced] = useState('')
  useEffect(() => {
    const ctrl = animate(val, to, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(v) {
        if (ref.current) ref.current.textContent = prefix + Math.round(v).toString() + suffix
      },
      onComplete() {
        setAnnounced(prefix + to.toString() + suffix)
      },
    })
    return ctrl.stop
  }, [to, prefix, suffix, val])
  return (
    <>
      <span ref={ref} aria-hidden="true">{prefix}0{suffix}</span>
      <span className="sr-only" aria-live="polite" aria-atomic="true">{announced}</span>
    </>
  )
})
```

Result on every real landing: visitor sees "40+", it snaps to "0+", then
counts back up over 1.8s. The value visibly regresses, which reads as a glitch
on a trust-first B2B page. It also runs for users with
`prefers-reduced-motion: reduce`, because nothing in this component checks it.

`LiveNumber` is used in two places (mobile row and desktop bottom bar), and
neither call site needs to change:

```tsx
/* src/components/CinematicHero.tsx:437 and :485 — current (identical shape) */
? <LiveNumber to={item.num} suffix={item.suffix} />
```

## Target

- If the page is prerendered (`IS_PRERENDERED === true`) **or** the user
  prefers reduced motion: render the final value immediately, as plain visible
  text. No count animation, no `aria-hidden`, no live region.
- Otherwise (fresh SPA navigation to `/`, motion allowed): keep the current
  count-up exactly as is (duration `1.8`, ease `[0.16, 1, 0.3, 1]`, sr-only
  announcement on complete).

```tsx
/* target */
const LiveNumber = memo(function LiveNumber({ to, prefix = '', suffix = '' }: { to: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const val = useMotionValue(0)
  const [announced, setAnnounced] = useState('')
  const prefersReduced = useReducedMotion() ?? false
  // Prerendered HTML already shows the final value — counting from 0 after
  // createRoot's remount would visibly drop the number, then re-climb.
  const skip = IS_PRERENDERED || prefersReduced
  useEffect(() => {
    if (skip) return
    const ctrl = animate(val, to, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(v) {
        if (ref.current) ref.current.textContent = prefix + Math.round(v).toString() + suffix
      },
      onComplete() {
        setAnnounced(prefix + to.toString() + suffix)
      },
    })
    return ctrl.stop
  }, [skip, to, prefix, suffix, val])
  if (skip) return <span>{prefix}{to}{suffix}</span>
  return (
    <>
      <span ref={ref} aria-hidden="true">{prefix}0{suffix}</span>
      <span className="sr-only" aria-live="polite" aria-atomic="true">{announced}</span>
    </>
  )
})
```

All hooks run before the early `return`, so the rules of hooks hold.

## Repo conventions to follow

- `IS_PRERENDERED` is already defined at the top of this same file
  (`src/components/CinematicHero.tsx:20-23`). Reuse it and do not redefine it.
- `useReducedMotion` is already imported from `framer-motion` on line 2 of this
  file. Exemplar of the `?? false` null-guard:
  `src/components/TrilogyHeroVideo.tsx:41` → `const prefersReduced = useReducedMotion() ?? false;`
- Early-return-in-effect exemplar:
  `src/components/TrilogyHeroVideo.tsx:75` → `if (prefersReduced || IS_PRERENDERING) return;`

## Steps

1. Open `src/components/CinematicHero.tsx`. Locate `const LiveNumber = memo(function LiveNumber(` (line 45).
2. Directly after the line `const [announced, setAnnounced] = useState('')`, insert:
   ```tsx
   const prefersReduced = useReducedMotion() ?? false
   // Prerendered HTML already shows the final value — counting from 0 after
   // createRoot's remount would visibly drop the number, then re-climb.
   const skip = IS_PRERENDERED || prefersReduced
   ```
3. Make the first line inside the `useEffect(() => {` body: `if (skip) return`
4. Change the effect dependency array from `[to, prefix, suffix, val]` to `[skip, to, prefix, suffix, val]`.
5. Directly before the existing `return (` of `LiveNumber`, insert:
   ```tsx
   if (skip) return <span>{prefix}{to}{suffix}</span>
   ```
6. Save. Change nothing else.

## Boundaries

- Do NOT touch the two `<LiveNumber … />` call sites, the `STATS` array, or any other component in this file.
- Do NOT change the count duration, easing, or the sr-only announcement on the animated path.
- Do NOT touch `src/main.tsx`, `scripts/prerender.ts`, or `scripts/inject-schemas.mjs`.
- Do NOT add dependencies or a `MotionConfig`.
- If the code at line 45 does not match the "current" excerpt above, STOP and report the drift. Do not improvise.

## Verification

- **Mechanical**:
  - `npx tsc --noEmit -p .` → exit 0.
  - `npx vitest run` → all tests pass (136 at time of writing).
- **Feel check** (needs a production build, because the bug only exists on prerendered HTML):
  - First unregister the PWA service worker and clear caches (DevTools → Application → Service workers → Unregister, Storage → Clear site data). Old bundles are cached aggressively.
  - Build and serve the prerendered `dist/`, open `/` at desktop width, and throttle the network to "Fast 4G" so the gap before JS loads is visible.
  - Watch the bottom stats bar from first paint: it must read `5`, `40+`, `10+`, `SGS` from first paint and **never** show `0` or change.
  - Repeat at 390px width (mobile stats row under the trust badges). Same result.
  - Navigate to `/products`, then back to `/` via an in-app link (SPA navigation): counters **should** count up from 0 once. That path is unchanged by design.
  - DevTools → Rendering → Emulate `prefers-reduced-motion: reduce`, then repeat the SPA navigation: numbers appear at their final value, with no counting.
  - Accessibility tree: on the skip path each stat is exposed once as plain text (e.g. "40+"), not hidden.
- **Done when**: on a prerendered load the stat spans' `textContent` never equals `0`/`0+` at any point. Verify with a DevTools Performance recording with screenshots, or a `MutationObserver` logging their `textContent`.
