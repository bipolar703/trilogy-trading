import '@testing-library/jest-dom'
import type { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers'

// Vitest 5 no longer reads matcher types from the global `jest.Matchers`
// interface (which is what the import above augments), and jest-dom's own
// `/vitest` typings still target Vitest 4's one-parameter `Assertion<T>`.
// Register the matchers on Vitest 5's `Matchers<R, T>` so tsc sees them.
declare module 'vitest' {
  interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown>
    extends TestingLibraryMatchers<unknown, R> {}
}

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
