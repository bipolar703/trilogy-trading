import { useEffect, useState } from 'react'

/**
 * True while the home page's hero CTA row ([data-hero-ctas]) is in the
 * viewport. Fixed-position overlays (Trade Desk toggle, WhatsApp button) use
 * this to get out of the way — on short mobile viewports the hero's stacked
 * CTA buttons land in the same fixed bottom band, and the widget otherwise
 * sits on top of "Request a Quote". Non-Home pages have no such element, so
 * this stays false there and never affects them.
 */
export function useHeroCtaInView(): boolean {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    let intersectionObserver: IntersectionObserver | null = null

    const attach = (el: Element) => {
      intersectionObserver = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
      intersectionObserver.observe(el)
    }

    const el = document.querySelector('[data-hero-ctas]')
    if (el) {
      attach(el)
      return () => intersectionObserver?.disconnect()
    }

    // CinematicHero is React.lazy — its chunk (and this element) may not
    // exist yet on first paint, same as Footer's delayed mount.
    const mutationObserver = new MutationObserver(() => {
      const found = document.querySelector('[data-hero-ctas]')
      if (found) {
        attach(found)
        mutationObserver.disconnect()
      }
    })
    mutationObserver.observe(document.body, { childList: true, subtree: true })
    return () => {
      mutationObserver.disconnect()
      intersectionObserver?.disconnect()
    }
  }, [])

  return inView
}
