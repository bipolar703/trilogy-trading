/**
 * blog.ts query tests — guards the default-limit fix (Fix #6).
 * Verifies fetchPosts() applies a bounded limit by default and fetchPostBySlug
 * caps at 1.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('firebase/firestore/lite', () => ({
  getFirestore: vi.fn(() => ({})),
  collection: vi.fn(() => 'col'),
  query: vi.fn((...args: unknown[]) => args),
  where: vi.fn(() => 'where'),
  orderBy: vi.fn(() => 'orderBy'),
  limit: vi.fn((n: number) => ({ _limit: n })),
  getDocs: vi.fn(async () => ({ docs: [], empty: true })),
}))

vi.mock('@/lib/firebase', () => ({ app: {}, initAppCheck: vi.fn() }))

describe('blog.ts queries', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetchPosts applies a default limit of 24 when called with no argument', async () => {
    const { limit } = await import('firebase/firestore/lite')
    const { fetchPosts } = await import('@/lib/blog')
    await fetchPosts()
    expect(limit).toHaveBeenCalledWith(24)
  })

  it('fetchPosts honours an explicit limit', async () => {
    const { limit } = await import('firebase/firestore/lite')
    const { fetchPosts } = await import('@/lib/blog')
    await fetchPosts(6)
    expect(limit).toHaveBeenCalledWith(6)
  })

  it('fetchPostBySlug caps the query at 1 result', async () => {
    const { limit } = await import('firebase/firestore/lite')
    const { fetchPostBySlug } = await import('@/lib/blog')
    await fetchPostBySlug('some-slug')
    expect(limit).toHaveBeenCalledWith(1)
  })

  it('initialises App Check before the Lite read', async () => {
    const { initAppCheck } = await import('@/lib/firebase')
    const { getDocs } = await import('firebase/firestore/lite')
    const { fetchPosts } = await import('@/lib/blog')
    await fetchPosts()
    expect(initAppCheck).toHaveBeenCalled()
    expect(vi.mocked(initAppCheck).mock.invocationCallOrder[0])
      .toBeLessThan(vi.mocked(getDocs).mock.invocationCallOrder[0])
  })
})
