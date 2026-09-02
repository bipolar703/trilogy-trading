import '@testing-library/jest-dom'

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
