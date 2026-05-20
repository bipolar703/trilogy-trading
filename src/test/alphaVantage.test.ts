import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

vi.mock('firebase/functions', () => ({
  getFunctions: vi.fn(() => ({})),
  httpsCallable: vi.fn(),
}))
vi.mock('@/lib/firebase', () => ({ app: {} }))

import {
  fetchCommodityPrice,
  getMarketPulse,
  PRODUCT_TO_COMMODITY_MAP,
  type CommodityType,
} from '@/services/alphaVantage'

describe('alphaVantage service', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  describe('PRODUCT_TO_COMMODITY_MAP', () => {
    it('maps metals to ALUMINUM and COPPER', () => {
      expect(PRODUCT_TO_COMMODITY_MAP.metals).toEqual(['ALUMINUM', 'COPPER'])
    })
    it('maps energy to BRENT and NATURAL_GAS', () => {
      expect(PRODUCT_TO_COMMODITY_MAP.energy).toEqual(['BRENT', 'NATURAL_GAS'])
    })
    it('covers all expected product categories', () => {
      const keys = Object.keys(PRODUCT_TO_COMMODITY_MAP)
      expect(keys).toContain('metals')
      expect(keys).toContain('energy')
      expect(keys).toContain('fertilizers')
      expect(keys).toContain('construction')
      expect(keys).toContain('petrochemicals')
    })
  })

  // VITE_ALPHA_VANTAGE_KEY='' in vitest.config → falls through to 1200ms mock path
  describe('fetchCommodityPrice', () => {
    it('returns mock data for WTI', async () => {
      const p = fetchCommodityPrice('WTI')
      vi.advanceTimersByTime(1200)
      const r = await p
      expect(r?.value).toBe('82.45')
      expect(r?.unit).toBe('USD/BBL')
    })

    it('returns mock data for BRENT with negative change', async () => {
      const p = fetchCommodityPrice('BRENT')
      vi.advanceTimersByTime(1200)
      const r = await p
      expect(r?.value).toBe('86.10')
      expect(r?.change).toBe(-0.8)
    })

    it('returns correct shape for all commodity types', async () => {
      const commodities: CommodityType[] = ['WTI', 'BRENT', 'NATURAL_GAS', 'COPPER', 'ALUMINUM']
      for (const c of commodities) {
        const p = fetchCommodityPrice(c)
        vi.advanceTimersByTime(1200)
        const r = await p
        expect(r).toMatchObject({
          value: expect.any(String),
          unit: expect.any(String),
          date: expect.any(String),
          change: expect.any(Number),
        })
      }
    })

    it('includes today\'s date in mock data', async () => {
      const today = new Date().toISOString().split('T')[0]
      const p = fetchCommodityPrice('COPPER')
      vi.advanceTimersByTime(1200)
      const r = await p
      expect(r?.date).toBe(today)
    })
  })

  describe('getMarketPulse', () => {
    it('returns null for unknown product', async () => {
      expect(await getMarketPulse('unknown')).toBeNull()
    })

    it('returns prices for all mapped commodities in metals', async () => {
      const p = getMarketPulse('metals')
      vi.advanceTimersByTime(1200)
      const r = await p
      expect(r).toHaveProperty('ALUMINUM')
      expect(r).toHaveProperty('COPPER')
    })

    it('returns prices for energy', async () => {
      const p = getMarketPulse('energy')
      vi.advanceTimersByTime(1200)
      const r = await p
      expect(r).toHaveProperty('BRENT')
      expect(r).toHaveProperty('NATURAL_GAS')
    })

    it('only includes keys for the mapped commodities', async () => {
      const p = getMarketPulse('fertilizers')
      vi.advanceTimersByTime(1200)
      const r = await p
      Object.keys(r ?? {}).forEach(k =>
        expect(PRODUCT_TO_COMMODITY_MAP.fertilizers).toContain(k)
      )
    })
  })
})
