# Trilogy Trading LLC — React/TSX Starter

A full multi-page React starter built on the Trilogy Trading LLC design system.

## Tech Stack

| Tool | Version |
|---|---|
| React | 18 |
| TypeScript | 5 |
| Vite | 5 |
| Tailwind CSS | 3 |
| React Router | v6 |
| Framer Motion | 11 |
| Lucide React | latest |

## Design System

| Token | Value |
|---|---|
| Background (deep) | `#050d1a` |
| Background (base) | `#0f172a` |
| Background (card) | `#111827` |
| Background (elevated) | `#1f2937` |
| Gold primary | `#d4af37` |
| Gold mid | `#b8860b` |
| Gold dark | `#92400e` |
| Display font | Playfair Display |
| Body font | Source Sans 3 |

## Pages

```
/           → Home     (Hero, Stats, Product highlights, Why Us, Services teaser, CTA)
/products   → Products (Searchable, expandable category cards)
/services   → Services (Cards, gold stats strip, 5-step process)
/about      → About    (Mission, Values, MENA markets)
/contact    → Contact  (RFQ form with success state)
```

## Shared Components

- **`AnimatedHeader`** — Reusable page header with radial gradient background, pulsing light orbs, badge + gradient title + subtitle
- **`Navbar`** — Sticky, scroll-aware, with mobile drawer
- **`Footer`** — 4-column grid: brand, nav links, products, contact

## Global CSS utilities

```css
.header-bg          /* Animated page header background */
.gradient-text-gold /* Animated gold shine text */
.card-gold-hover    /* Card with shimmer sweep on hover */
.btn-primary        /* Gold gradient button */
.btn-secondary      /* Gold outlined button */
.animate-fade-slide /* Entrance animation */
.animate-float      /* Floating element animation */
.animate-fade-in    /* Fade + slide up */
.delay-{100-600}    /* Stagger helpers */
```

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Connecting the Contact Form

Open `src/pages/Contact.tsx` and replace the mock `setTimeout` in `handleSubmit` with your real endpoint:

**Option A — Formspree:**
```ts
const res = await fetch('https://formspree.io/f/YOUR_ID', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(form),
})
```

**Option B — EmailJS:**
```ts
import emailjs from '@emailjs/browser'
await emailjs.send('SERVICE_ID', 'TEMPLATE_ID', form, 'PUBLIC_KEY')
```

**Option C — Your own backend / n8n webhook:**
```ts
await fetch('https://your-n8n-instance/webhook/rfq', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(form),
})
```

## Adding i18n (Arabic / Chinese)

This starter is structured for easy i18n. Recommended approach:

1. `npm install i18next react-i18next`
2. Create `src/i18n/` with `en.json`, `ar.json`, `zh.json`
3. Add `dir="rtl"` to `<html>` for Arabic and flip the Tailwind `dir` utilities

## Extending

- Add new pages: create `src/pages/NewPage.tsx`, import in `App.tsx`, add route + nav link in `src/data/siteData.ts`
- Add product items: edit `PRODUCT_CATEGORIES` in `src/data/siteData.ts`
- Change brand colors: update the `@theme` block in `src/styles/globals.css` (Tailwind 4 CSS-first config)
