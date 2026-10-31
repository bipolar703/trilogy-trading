import type { ReactElement, ReactNode } from 'react'
import { render, act, type RenderOptions } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import i18n, { setLanguage } from '@/i18n'

// Matches main.tsx's BrowserRouter — tests must run on the same router semantics as production.
const ROUTER_FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true } as const

/**
 * Wraps a component the same way it's wrapped in production: real i18n
 * instance (not a mock — src/i18n.ts already loads both locale bundles), a
 * router (Link/useLocation crash without one), and HelmetProvider (any page
 * rendering <SEO> crashes without one — react-helmet-async reads
 * context.helmetInstances unconditionally).
 * children: ReactNode (not ReactElement) — RTL's `wrapper` option always
 * passes exactly this shape, and the narrower type doesn't unify with it.
 */
function Providers({ children }: { children: ReactNode }) {
  return (
    <HelmetProvider>
      <MemoryRouter future={ROUTER_FUTURE}>
        <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
      </MemoryRouter>
    </HelmetProvider>
  )
}

// Passed as RTL's `wrapper` option (not applied manually to `ui`) so that
// `rerender()` — which only re-renders the element you hand it, not a tree
// you wrapped by hand — keeps the Router/i18n context on every subsequent call.
export function renderWithProviders(ui: ReactElement, options?: RenderOptions) {
  return render(ui, { wrapper: Providers, ...options })
}

/**
 * For a component that reads a route param via useParams — a bare
 * MemoryRouter (renderWithProviders) never matches a path, so useParams()
 * always returns undefined. Mounts `ui` at `path` (e.g. "/blog/:slug"),
 * navigated to `route` (e.g. "/blog/my-post").
 */
export function renderWithRoute(
  ui: ReactElement,
  path: string,
  route: string,
  options?: RenderOptions
) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[route]} future={ROUTER_FUTURE}>
        <I18nextProvider i18n={i18n}>
          <Routes>
            <Route path={path} element={ui} />
          </Routes>
        </I18nextProvider>
      </MemoryRouter>
    </HelmetProvider>,
    options
  )
}

/**
 * Switch the real i18n instance to Arabic for an RTL-behavior test, and back
 * after. Wrapped in act() on both sides: setLanguage fires i18next's
 * languageChanged event, which re-renders any already-mounted component
 * subscribed via useTranslation — React warns if that update happens outside
 * an act() boundary, and the warning is real (it means an assertion could run
 * before the update settles).
 */
export async function withArabic(fn: () => void | Promise<void>) {
  await act(async () => {
    await setLanguage('ar')
  })
  try {
    await fn()
  } finally {
    await act(async () => {
      await setLanguage('en')
    })
  }
}

export * from '@testing-library/react'
