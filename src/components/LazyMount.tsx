import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Defers mounting `children` (and therefore any React.lazy import() inside
 * it) until the placeholder scrolls within `rootMargin` of the viewport.
 * React.lazy's import() fires on first render attempt regardless of scroll
 * position — Suspense only swaps in a fallback while it loads, it doesn't
 * wait for visibility. Below-fold sections need this gate so their JS
 * doesn't execute during the initial-load TBT window.
 *
 * `minHeight` must match the eventual Suspense fallback's reserved height —
 * see the CLS note on PartnersCarousel in Home.tsx (a zero-height fallback
 * measured CLS 0.713 in production).
 *
 * scripts/prerender.ts never scrolls the page before capturing page.content()
 * — an IntersectionObserver gate would freeze far-down sections as empty
 * placeholders in the static HTML. Render immediately when
 * window.__IS_PRERENDERING__ is set, same flag TrilogyHeroVideo/App.tsx use.
 */
export default function LazyMount({
  children,
  minHeight,
  rootMargin = '600px',
}: {
  children: ReactNode
  minHeight: number
  rootMargin?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [show, setShow] = useState(
    () => typeof window !== 'undefined' && (window as unknown as Record<string, unknown>).__IS_PRERENDERING__ === true
  )

  useEffect(() => {
    if (show) return
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true)
          observer.disconnect()
        }
      },
      { rootMargin }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [show, rootMargin])

  if (show) return <>{children}</>
  return <div ref={ref} style={{ minHeight }} />
}
