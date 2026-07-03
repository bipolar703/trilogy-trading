/**
 * Third-party brand colors — single source of truth.
 * These are external brand constants, not part of the Trilogy navy/gold design
 * system. Update here when a platform changes its brand guidelines.
 *
 * NOTE: Tailwind's JIT compiler only emits arbitrary color classes (e.g.
 * `bg-[#25D366]`) when the literal hex appears in a static class string at build
 * time. It cannot resolve these constants inside a template literal, so any
 * className using these colors must keep the literal hex (and stay in sync with
 * the values below). Inline `style` props can reference these constants freely.
 */
export const BRAND_COLORS = {
  linkedin: '#0A66C2',
  whatsapp: '#25D366',
} as const

export type BrandColorKey = keyof typeof BRAND_COLORS
