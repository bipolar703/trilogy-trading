/**
 * CinematicHero's LiveNumber stat counters (plans/001-hero-counter-no-reset.md).
 *
 * The homepage ships prerendered with the final stat values in the HTML, and
 * main.tsx remounts with createRoot, so a counter that starts at 0 makes the
 * number visibly drop and re-climb. Contract:
 *  - prerendered (`data-prerendered` on <html>) or reduced motion → the final
 *    value renders immediately as plain visible text, never 0.
 *  - otherwise → count up from 0, announce the final value via sr-only on finish.
 *
 * IS_PRERENDERED is evaluated once at module load, so each case re-imports the
 * component after setting (or clearing) the attribute.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { ComponentType } from 'react'
import { renderWithProviders, screen, act } from '@/test/test-utils'

const motion = vi.hoisted(() => ({ reduced: false }))

vi.mock('framer-motion', async (importOriginal) => {
  const actual = await importOriginal<typeof import('framer-motion')>()
  return { ...actual, useReducedMotion: () => motion.reduced }
})

// Final values from STATS in CinematicHero.tsx. Each renders twice: the
// mobile row and the md+ bottom bar.
const FINAL_VALUES = ['5', '40+', '10+']

async function loadHero(prerendered: boolean): Promise<ComponentType> {
  if (prerendered) document.documentElement.setAttribute('data-prerendered', '')
  else document.documentElement.removeAttribute('data-prerendered')
  vi.resetModules()
  return (await import('@/components/CinematicHero')).default
}

/**
 * What a sighted user sees in each stat cell, minus the static "SGS". On the
 * animated path the cell also holds the sr-only announcement, so read only the
 * visible (aria-hidden) counter span there.
 */
function counterTexts(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll('span.tabular-nums'))
    .map((cell) => (cell.querySelector('[aria-hidden="true"]') ?? cell).textContent ?? '')
    .filter((txt) => txt !== 'SGS')
}

afterEach(() => {
  document.documentElement.removeAttribute('data-prerendered')
  motion.reduced = false
  vi.useRealTimers()
})

describe('CinematicHero LiveNumber', () => {
  beforeEach(() => {
    motion.reduced = false
  })

  it('renders final values on the first commit when the page is prerendered', async () => {
    const Hero = await loadHero(true)
    const { container } = renderWithProviders(<Hero />)

    // Synchronously after mount — no timers, no animation frames.
    const texts = counterTexts(container)
    expect(texts).toHaveLength(FINAL_VALUES.length * 2)
    expect(new Set(texts)).toEqual(new Set(FINAL_VALUES))
    expect(texts.some((txt) => /^0\+?$/.test(txt))).toBe(false)
  })

  it('exposes prerendered values as plain text: no aria-hidden, no live region', async () => {
    const Hero = await loadHero(true)
    const { container } = renderWithProviders(<Hero />)

    for (const value of FINAL_VALUES) {
      for (const el of screen.getAllByText(value)) {
        expect(el.closest('[aria-hidden="true"]')).toBeNull()
      }
    }
    expect(container.querySelector('[aria-live="polite"][aria-atomic="true"]')).toBeNull()
  })

  it('never shows 0 or an intermediate value at any point on the prerendered path', async () => {
    vi.useFakeTimers()
    const Hero = await loadHero(true)
    const { container } = renderWithProviders(<Hero />)

    // Sample every 50 ms across the scan line (100/900 ms) and a full
    // would-be count-up (1.8 s). Each act() boundary flushes React and timers.
    const seen = new Set(counterTexts(container))
    for (let ms = 0; ms < 3000; ms += 50) {
      await act(async () => { vi.advanceTimersByTime(50) })
      counterTexts(container).forEach((txt) => seen.add(txt))
    }

    expect(seen).toEqual(new Set(FINAL_VALUES))
  })

  it('renders final values immediately when the user prefers reduced motion', async () => {
    motion.reduced = true
    vi.useFakeTimers()
    const Hero = await loadHero(false)
    const { container } = renderWithProviders(<Hero />)

    // Not prerendered, so the phase cascade still gates when the stats appear
    // (phase 3 at 700 ms, phase 4 at 950 ms). Step past it.
    await act(async () => { vi.advanceTimersByTime(1000) })

    const texts = counterTexts(container)
    expect(texts).toHaveLength(FINAL_VALUES.length * 2)
    expect(new Set(texts)).toEqual(new Set(FINAL_VALUES))
    expect(container.querySelector('[aria-live="polite"][aria-atomic="true"]')).toBeNull()
  })

  it('counts up from 0 and announces the final value on a fresh SPA load', async () => {
    const Hero = await loadHero(false)
    const { container } = renderWithProviders(<Hero />)

    // Phase 3 (700 ms) mounts the bottom-bar counters at 0.
    await screen.findAllByText('0+', {}, { timeout: 2000 })
    const counting = Array.from(container.querySelectorAll('span[aria-hidden="true"]'))
      .filter((el) => el.closest('span.tabular-nums'))
    expect(counting.length).toBeGreaterThan(0)

    // 1.8 s count-up, then onComplete fills the sr-only live region.
    const announced = await screen.findAllByText('40+', { selector: '[aria-live="polite"]' }, { timeout: 4000 })
    expect(announced.length).toBeGreaterThan(0)
    expect(counterTexts(container)).toEqual(expect.arrayContaining(FINAL_VALUES))
  }, 10_000)
})
