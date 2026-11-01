/**
 * RFQ service tests — guards the bounded-query fix (Fix #1).
 * Verifies subscribeToLeads applies a positive limit() and returns an unsub fn.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockUnsub = vi.fn()

const mockDoc = (id: string, data: Record<string, unknown>) => ({
  id,
  data: () => data,
})

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
  collection: vi.fn(() => 'leads-col'),
  onSnapshot: vi.fn(() => mockUnsub),
  orderBy: vi.fn(() => 'orderBy'),
  query: vi.fn((...args: unknown[]) => args),
  limit: vi.fn((n: number) => ({ _limit: n })),
  startAfter: vi.fn((doc: unknown) => ({ _startAfter: doc })),
  getDocs: vi.fn(),
}))

vi.mock('@/lib/firebase', () => ({ app: {} }))

describe('rfqService.subscribeToLeads', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('applies a positive limit to the leads query', async () => {
    const { limit } = await import('firebase/firestore')
    const { subscribeToLeads } = await import('@/services/rfqService')

    await subscribeToLeads(() => {})

    expect(limit).toHaveBeenCalledTimes(1)
    const limitArg = vi.mocked(limit).mock.calls[0][0] as number
    expect(limitArg).toBeGreaterThan(0)
  })

  it('returns an unsubscribe function', async () => {
    const { subscribeToLeads } = await import('@/services/rfqService')
    const unsub = await subscribeToLeads(() => {})
    expect(typeof unsub).toBe('function')
  })

  it('hands the callback the last raw doc snapshot for cursoring', async () => {
    const { onSnapshot } = await import('firebase/firestore')
    const { subscribeToLeads } = await import('@/services/rfqService')

    const docs = [
      mockDoc('a', { saved_at: 2, full_name: 'A' }),
      mockDoc('b', { saved_at: 1, full_name: 'B' }),
    ]
    vi.mocked(onSnapshot).mockImplementation(((_q: unknown, cb: (snap: unknown) => void) => {
      cb({ docs })
      return mockUnsub
    }) as never)

    let received: unknown
    await subscribeToLeads((_leads, lastDoc) => { received = lastDoc })

    expect(received).toBe(docs[1])
  })
})

describe('rfqService.loadMoreLeads', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('queries after the given cursor and reports hasMore when a full page returns', async () => {
    const { getDocs, startAfter, limit } = await import('firebase/firestore')
    const { loadMoreLeads } = await import('@/services/rfqService')

    const cursor = mockDoc('cursor', { saved_at: 5 })
    const pageDocs = Array.from({ length: 100 }, (_, i) => mockDoc(`d${i}`, { saved_at: 100 - i }))
    vi.mocked(getDocs).mockResolvedValue({ docs: pageDocs } as never)

    const result = await loadMoreLeads(cursor as never, 100)

    expect(startAfter).toHaveBeenCalledWith(cursor)
    expect(limit).toHaveBeenCalledWith(100)
    expect(result.leads).toHaveLength(100)
    expect(result.hasMore).toBe(true)
    expect(result.lastDoc).toBe(pageDocs[99])
  })

  it('reports hasMore false when fewer than a full page returns', async () => {
    const { getDocs } = await import('firebase/firestore')
    const { loadMoreLeads } = await import('@/services/rfqService')

    const cursor = mockDoc('cursor', { saved_at: 5 })
    const pageDocs = [mockDoc('last', { saved_at: 1 })]
    vi.mocked(getDocs).mockResolvedValue({ docs: pageDocs } as never)

    const result = await loadMoreLeads(cursor as never, 100)

    expect(result.leads).toHaveLength(1)
    expect(result.hasMore).toBe(false)
    expect(result.lastDoc).toBe(pageDocs[0])
  })

  it('returns hasMore false and a null lastDoc when there is nothing left', async () => {
    const { getDocs } = await import('firebase/firestore')
    const { loadMoreLeads } = await import('@/services/rfqService')

    vi.mocked(getDocs).mockResolvedValue({ docs: [] } as never)

    const result = await loadMoreLeads(mockDoc('cursor', {}) as never, 100)

    expect(result.leads).toEqual([])
    expect(result.hasMore).toBe(false)
    expect(result.lastDoc).toBeNull()
  })
})
