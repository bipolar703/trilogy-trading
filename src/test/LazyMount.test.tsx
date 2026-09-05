/**
 * LazyMount gates a below-fold React.lazy import behind visibility (fixing
 * the 530ms mobile TBT from Home eagerly importing SupplyMap/PartnersCarousel/
 * MarketNews on mount) — but must render immediately during the Playwright
 * prerender capture, which never scrolls the page, or those sections would
 * freeze as empty placeholders in the shipped static HTML.
 */
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, act } from '@testing-library/react'
import LazyMount from '@/components/LazyMount'

afterEach(() => {
  cleanup()
  delete (window as unknown as Record<string, unknown>).__IS_PRERENDERING__
})

describe('LazyMount', () => {
  it('reserves minHeight and withholds children until observed as intersecting', () => {
    let fireIntersecting: (() => void) | null = null
    class TriggerableObserver implements IntersectionObserver {
      readonly root = null
      readonly rootMargin = ''
      readonly thresholds: ReadonlyArray<number> = []
      constructor(cb: IntersectionObserverCallback) {
        fireIntersecting = () => cb([{ isIntersecting: true } as IntersectionObserverEntry], this)
      }
      observe = () => {}
      unobserve = () => {}
      disconnect = () => {}
      takeRecords = () => []
    }
    const original = globalThis.IntersectionObserver
    globalThis.IntersectionObserver = TriggerableObserver as unknown as typeof IntersectionObserver

    const { container } = render(
      <LazyMount minHeight={480}>
        <div>real content</div>
      </LazyMount>
    )

    expect(screen.queryByText('real content')).not.toBeInTheDocument()
    expect((container.firstChild as HTMLElement).style.minHeight).toBe('480px')

    act(() => fireIntersecting!())
    expect(screen.getByText('real content')).toBeInTheDocument()

    globalThis.IntersectionObserver = original
  })

  it('renders children immediately during prerender, skipping the visibility gate', () => {
    ;(window as unknown as Record<string, unknown>).__IS_PRERENDERING__ = true
    render(
      <LazyMount minHeight={480}>
        <div>real content</div>
      </LazyMount>
    )
    expect(screen.getByText('real content')).toBeInTheDocument()
  })
})
