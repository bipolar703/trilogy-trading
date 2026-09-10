/**
 * URL-level language routing.
 *
 * Arabic is served under an `/ar` path prefix so each language has a distinct,
 * crawlable URL. Without one, hreflang has nothing to point at and the Arabic
 * half of the site is invisible to search — a client-side toggle produces no
 * address a crawler can index.
 *
 * English is unprefixed and is the x-default.
 *
 * Pure string helpers, deliberately dependency-free: the prerender script and
 * the SEO data lookups use these, and neither should pull in i18next.
 */

export const AR_PREFIX = '/ar'

export type AppLocale = 'en' | 'ar'

/** `/ar/products` → `/products`, `/ar` → `/`, `/products` → `/products`. */
export function stripLocale(pathname: string): string {
  if (pathname === AR_PREFIX) return '/'
  if (pathname.startsWith(`${AR_PREFIX}/`)) return pathname.slice(AR_PREFIX.length)
  return pathname
}

/** Which language a path is asking for. */
export function localeFromPath(pathname: string): AppLocale {
  return pathname === AR_PREFIX || pathname.startsWith(`${AR_PREFIX}/`) ? 'ar' : 'en'
}

/** `('/products', 'ar')` → `/ar/products`. Idempotent — safe on an already-prefixed path. */
export function localizedPath(pathname: string, locale: AppLocale): string {
  const base = stripLocale(pathname)
  if (locale !== 'ar') return base
  return base === '/' ? AR_PREFIX : `${AR_PREFIX}${base}`
}

/**
 * Whether a route has a real Arabic counterpart.
 *
 * Blog posts do not: the articles are written in English, so an /ar/blog/<slug>
 * URL would serve English prose while hreflang told Google it was Arabic. That is
 * duplicate content plus a false language claim, and a false claim can cost the
 * hreflang annotations on the 23 pages that ARE translated. They are therefore
 * left out of the prerender, the sitemap and the hreflang set, and the /ar route
 * stays reachable only so the language toggle does not dead-end on an article.
 */
export function hasArabicVersion(pathname: string): boolean {
  return !stripLocale(pathname).startsWith('/blog/')
}
