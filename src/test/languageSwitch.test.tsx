/**
 * EN <-> AR language switch, end to end through the real <App />.
 *
 * The navbar toggle doesn't call i18n directly: it navigates to the /ar (or
 * unprefixed) URL, and App's LocaleFromPath turns the URL into setLanguage().
 * i18n.ts then flips <html dir/lang>, and the browser language detector
 * persists the choice to localStorage. i18n.test.ts covers setLanguage() in
 * isolation; this covers the user-facing wiring plus the persisted choice.
 */
import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { I18nextProvider } from 'react-i18next'
import i18n, { setLanguage } from '@/i18n'
import App from '@/App'
import { render, screen, waitFor, act, within } from '@/test/test-utils'

// The Firebase SDK must never initialise in a unit test (no env, no network).
vi.mock('@/lib/firebase', () => ({ app: {}, db: {}, initAppCheck: vi.fn() }))

// jsdom has no matchMedia. Report a touch device so SmoothScroll takes its
// native-scroll branch instead of booting Lenis' rAF loop.
window.matchMedia = ((query: string) => ({
  matches: query.includes('pointer: coarse'),
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
})) as typeof window.matchMedia
// ScrollToTop calls this on every route change; jsdom only logs "not implemented".
window.scrollTo = (() => {}) as typeof window.scrollTo
// App's route-chunk prefetch and Navbar's LiveTicker mount are deferred to an
// idle callback, falling back to a 2 s setTimeout when it's missing (jsdom).
// Whether that timer fired before the file finished made coverage totals vary
// run to run and pulled the ticker's market-data fetch into the test. An idle
// callback that never fires keeps both out; neither is under test here.
window.requestIdleCallback = (() => 0) as typeof window.requestIdleCallback
window.cancelIdleCallback = (() => {}) as typeof window.cancelIdleCallback

const STORAGE_KEY = 'i18nextLng' // i18next-browser-languagedetector default

let currentPath = ''
function LocationProbe() {
  currentPath = useLocation().pathname
  return null
}

function renderApp(path: string) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <I18nextProvider i18n={i18n}>
          <App />
          <LocationProbe />
        </I18nextProvider>
      </MemoryRouter>
    </HelmetProvider>,
  )
}

const html = document.documentElement
const toArabic = () => screen.getByRole('button', { name: 'التبديل إلى العربية' })
const toEnglish = () => screen.getByRole('button', { name: 'Switch to English' })
// Scoped to the navbar (<header>): once the Footer mounts it repeats these links.
const navLink = (name: string) => within(screen.getByRole('banner')).findByRole('link', { name })

beforeEach(async () => {
  await act(async () => { await setLanguage('en') })
  localStorage.clear()
})

afterAll(async () => {
  await setLanguage('en')
  localStorage.clear()
})

describe('language switch (navbar toggle -> URL -> i18n)', { timeout: 15_000 }, () => {
  it('switches EN -> AR: /ar URL, dir=rtl, lang=ar, Arabic copy, choice persisted', async () => {
    const user = userEvent.setup()
    renderApp('/contact')
    await navLink('Products')
    expect(html).toHaveAttribute('dir', 'ltr')
    expect(html).toHaveAttribute('lang', 'en')

    await user.click(toArabic())

    await waitFor(() => expect(html).toHaveAttribute('dir', 'rtl'))
    expect(html).toHaveAttribute('lang', 'ar')
    expect(currentPath).toBe('/ar/contact')
    expect(await navLink('المنتجات')).toHaveAttribute('href', '/ar/products')
    expect(toEnglish()).toHaveTextContent('EN')
    expect(localStorage.getItem(STORAGE_KEY)).toBe('ar')
  })

  it('switches AR -> EN: unprefixed URL, dir=ltr, lang=en, English copy, choice persisted', async () => {
    const user = userEvent.setup()
    renderApp('/ar/contact')
    await waitFor(() => expect(html).toHaveAttribute('dir', 'rtl'))
    await navLink('المنتجات')

    await user.click(toEnglish())

    await waitFor(() => expect(html).toHaveAttribute('dir', 'ltr'))
    expect(html).toHaveAttribute('lang', 'en')
    expect(currentPath).toBe('/contact')
    expect(await navLink('Products')).toHaveAttribute('href', '/products')
    expect(toArabic()).toHaveTextContent('AR')
    expect(localStorage.getItem(STORAGE_KEY)).toBe('en')
  })

  it('round-trips EN -> AR -> EN without getting stuck', async () => {
    const user = userEvent.setup()
    renderApp('/contact')
    await navLink('Products')

    await user.click(toArabic())
    await waitFor(() => expect(html).toHaveAttribute('dir', 'rtl'))
    await user.click(toEnglish())
    await waitFor(() => expect(html).toHaveAttribute('dir', 'ltr'))

    expect(currentPath).toBe('/contact')
    expect(i18n.language).toBe('en')
    expect(localStorage.getItem(STORAGE_KEY)).toBe('en')
  })

  it('lets the URL win over a persisted Arabic choice on an English route', async () => {
    localStorage.setItem(STORAGE_KEY, 'ar')
    await act(async () => { await setLanguage('ar') })

    renderApp('/contact')

    await waitFor(() => expect(html).toHaveAttribute('dir', 'ltr'))
    expect(i18n.language).toBe('en')
    expect(await navLink('Products')).toBeInTheDocument()
  })
})

describe('persisted language choice on a fresh load', () => {
  it('restores a stored Arabic choice before React mounts: dir=rtl, lang=ar, bundle loaded', async () => {
    localStorage.setItem(STORAGE_KEY, 'ar')
    html.removeAttribute('dir')
    html.removeAttribute('lang')

    // Re-evaluate src/i18n.ts as a page load would; it re-initialises the
    // shared i18next instance and runs its module-load dir/lang sync.
    vi.resetModules()
    const fresh = (await import('@/i18n')).default

    expect(fresh.language).toBe('ar')
    expect(html).toHaveAttribute('dir', 'rtl')
    expect(html).toHaveAttribute('lang', 'ar')
    await waitFor(() => expect(fresh.hasResourceBundle('ar', 'translation')).toBe(true))
  })

  it('defaults to English (dir=ltr) when nothing is stored', async () => {
    localStorage.removeItem(STORAGE_KEY)
    html.removeAttribute('dir')

    vi.resetModules()
    const fresh = (await import('@/i18n')).default

    expect(fresh.language).toMatch(/^en/)
    expect(html).toHaveAttribute('dir', 'ltr')
  })
})
