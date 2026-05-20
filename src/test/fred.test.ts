import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

vi.mock('firebase/functions', () => ({
  getFunctions: vi.fn(() => ({})),
  httpsCallable: vi.fn(),
}))
vi.mock('@/lib/firebase', () => ({ app: {} }))

import {
  fetchFredSeries,
  getEconomicPulse,
  FRED_SERIES_MAP,
} from '@/services/fred'

describe('fred service', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  describe('FRED_SERIES_MAP', () => {
    it('maps fertilizers to WPU0651 and PCU325311325311', () => {
      expect(FRED_SERIES_MAP.fertilizers).toContain('WPU0651')
      expect(FRED_SERIES_MAP.fertilizers).toContain('PCU325311325311')
    })
    it('does not map metals (no FRED series configured)', () => {
      expect(FRED_SERIES_MAP.metals).toBeUndefined()
    })
  })

  // VITE_FRED_API_KEY='' in vitest.config → falls through to 800ms mock path
  describe('fetchFredSeries', () => {
    it('returns mock data for WPU0651 flagged isMockData:true', async () => {
      const p = fetchFredSeries('WPU0651')
      vi.advanceTimersByTime(800)
      const r = await p
      expect(r?.id).toBe('WPU0651')
      expect(r?.latestValue).toBe('315.2')
      expect(r?.isMockData).toBe(true)
    })

    it('returns mock data for PCU325311325311', async () => {
      const p = fetchFredSeries('PCU325311325311')
      vi.advanceTimersByTime(800)
      const r = await p
      expect(r?.latestValue).toBe('280.5')
      expect(r?.isMockData).toBe(true)
    })

    it('falls back gracefully for an unknown series ID', async () => {
      const p = fetchFredSeries('UNKNOWN_SERIES')
      vi.advanceTimersByTime(800)
      const r = await p
      expect(r?.id).toBe('UNKNOWN_SERIES')
      expect(r?.latestValue).toBe('—')
      expect(r?.isMockData).toBe(true)
    })

    it('returns full expected shape', async () => {
      const p = fetchFredSeries('WPU0651')
      vi.advanceTimersByTime(800)
      const r = await p
      expect(r).toMatchObject({
        id: expect.any(String),
        title: expect.any(String),
        units: expect.any(String),
        lastUpdated: expect.any(String),
        latestValue: expect.any(String),
        change: expect.any(Number),
        isMockData: true,
      })
    })

    it('has a human-readable title for known series', async () => {
      const p = fetchFredSeries('WPU0651')
      vi.advanceTimersByTime(800)
      const r = await p
      expect(r?.title).toBe('Nitrogenous Fertilizer PPI')
    })
  })

  describe('getEconomicPulse', () => {
    it('returns null for product with no FRED mapping', async () => {
      expect(await getEconomicPulse('metals')).toBeNull()
    })

    it('returns null for unknown product', async () => {
      expect(await getEconomicPulse('unknown')).toBeNull()
    })

    it('returns array of series info for fertilizers', async () => {
      const p = getEconomicPulse('fertilizers')
      vi.advanceTimersByTime(800)
      const r = await p
      expect(Array.isArray(r)).toBe(true)
      expect(r!.length).toBeGreaterThan(0)
    })

    it('returns both fertilizer series', async () => {
      const p = getEconomicPulse('fertilizers')
      vi.advanceTimersByTime(800)
      const r = await p
      const ids = r?.map(s => s.id) ?? []
      expect(ids).toContain('WPU0651')
      expect(ids).toContain('PCU325311325311')
    })

    it('all returned series are flagged as mock data', async () => {
      const p = getEconomicPulse('fertilizers')
      vi.advanceTimersByTime(800)
      const r = await p
      r?.forEach(s => expect(s.isMockData).toBe(true))
    })
  })
})
