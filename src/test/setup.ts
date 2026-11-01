import '@testing-library/jest-dom'
import { vi } from 'vitest'

// NavigationProgress calls NProgress.done() on every route change, which
// removes the bar on a 400 ms timer. When a test that navigates finishes
// first, that timer fires after jsdom is torn down and Vitest fails the whole
// run on "document is not defined" (seen in CI from languageSwitch.test.tsx).
// The bar is purely visual and no test asserts on it.
vi.mock('nprogress', () => ({
  default: { configure: vi.fn(), start: vi.fn(), done: vi.fn() },
}))

// jsdom doesn't implement IntersectionObserver at all. framer-motion's
// whileInView (used across the blog/product/footer sections) calls it on
// mount, so any component using whileInView throws "IntersectionObserver is
// not defined" without this. The stub never actually fires a callback —
// components render in their `initial` state, which is enough for every
// test here (none assert on the post-reveal animated state).
class MockIntersectionObserver implements IntersectionObserver {
  readonly root: Element | Document | null = null
  readonly rootMargin: string = ''
  readonly thresholds: ReadonlyArray<number> = []
  observe = () => {}
  unobserve = () => {}
  disconnect = () => {}
  takeRecords = () => []
}
globalThis.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver
