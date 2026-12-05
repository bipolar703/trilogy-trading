---
name: trilogy-ui-quality
description: Improve Trilogy Trading responsive UI, WCAG-oriented accessibility, English/Arabic RTL, motion, and visual consistency using the existing navy/gold design system. Use for visual polish, mobile UX, navigation, forms, and component refactors.
---

# Trilogy UI quality

## Design constraints

- Read `.impeccable.md` first. The intent is sovereign, precise, and scarce: restrained navy surfaces, gold as the primary accent, data-led hierarchy, and deliberate motion—not generic consumer commerce, SaaS gradients, or novelty effects.
- Reuse the design tokens, fonts, spacing, existing shared components, and copy patterns in `src/styles/globals.css`, `tailwind.config.js`, `src/components`, and `src/data/siteData.ts`. Do not add a parallel token system or a public CDN dependency without a demonstrated requirement and performance review.
- Respect claims and factual product specifications. Do not invent certifications, prices, supply capabilities, company credentials, or customer outcomes to fill a design.

## Accessibility and interaction

- Prefer semantic HTML and native controls. Every control needs an accessible name; every form field needs a programmatic label; inline errors must be associated with fields and announced; invalid submission should keep focus in the flow and identify the first invalid control.
- Ensure keyboard operation, logical focus order, visible focus, `aria-current`/`aria-expanded`/`aria-pressed` where state requires it, and Escape behavior for dismissible overlays/drawers.
- Check the rendered foreground/background pair for WCAG AA text contrast (4.5:1 normal text, 3:1 large text); don't assume translucent white or gold-on-navy combinations pass. Provide non-color state cues.
- Make tap targets comfortable on coarse pointers; verify no horizontal overflow, clipped labels, or fixed controls covering page content at narrow widths.
- Respect `prefers-reduced-motion` in both CSS and Framer Motion. Remove nonessential movement rather than only slowing it. Avoid bounce and overly strong scale effects.

## Arabic/RTL

- Test the actual `/ar/...` route, not only an English page with `dir=rtl` forced. Locale URL is the source of truth for route links.
- Check alignment, DOM reading order, logical spacing, drawer direction, progress indicators, arrows, numeric/data fields, email/phone LTR formatting, and focus order. Do not mirror icons or layout twice when existing `rtl-flip`/logical utilities already do so.
- Keep Arabic typography on the project's existing Arabic font stack. English display-font assumptions do not automatically apply to Arabic text.

## Verification

- Run targeted component/unit tests and relevant Playwright checks. Cover keyboard-only navigation, validation and error/success feedback, responsive layout, and Arabic direction when the change affects those paths.
- Review at mobile and desktop viewport sizes. State the exact viewport/browser if a visual check was performed; don't claim WCAG conformance without testing the affected rendered states.
- Finish with lint, TypeScript, and build as feasible. Keep prerender CSS and hydration behavior intact; see `trilogy-performance-prerender` before changing route shells, animations, critical CSS, or image loading.
