/**
 * RFQ service tests — guards the bounded-query fix (Fix #1).
 * Verifies subscribeToLeads applies a positive limit() and returns an unsub fn.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockUnsub = vi.fn()

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(() => 'leads-col'),
  onSnapshot: vi.fn(() => mockUnsub),
  orderBy: vi.fn(() => 'orderBy'),
  query: vi.fn((...args: unknown[]) => args),
  limit: vi.fn((n: number) => ({ _limit: n })),
}))

vi.mock('@/lib/firebase', () => ({ db: {} }))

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
})
