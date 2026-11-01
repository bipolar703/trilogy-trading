import { describe, it, expect, beforeEach, vi } from 'vitest'

// gtag commands land in dataLayer as `arguments` objects: [command, name, params]
const call = (i: number) => Array.from(window.dataLayer[i] as IArguments)

describe('analytics', () => {
  beforeEach(() => {
    vi.resetModules() // fresh per-page error counter
    window.dataLayer = []
  })

  it('sends events as gtag commands with an explicit send_to', async () => {
    const { trackEvent } = await import('@/lib/analytics')
    trackEvent('form_submit', { form: 'contact' })
    expect(call(0)).toEqual(['event', 'form_submit', { form: 'contact', send_to: 'G-9HQBEK4PQ9' }])
  })

  it('reports errors as GA4 exception events, truncated and capped per page', async () => {
    const { trackError } = await import('@/lib/analytics')
    for (let i = 0; i < 15; i++) trackError(new Error('x'.repeat(300)), true)

    expect(window.dataLayer).toHaveLength(10)
    const [, name, params] = call(0) as [string, string, Record<string, unknown>]
    expect(name).toBe('exception')
    expect(params.description).toHaveLength(100)
    expect(params.fatal).toBe(true)
  })
})
