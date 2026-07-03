import { useEffect, useState } from 'react'

/**
 * True while the site footer is in (or near) the viewport. Fixed-position
 * overlays (cookie banner, PWA install prompt) use this to get out of the
 * way — otherwise they permanently cover the footer's links/social icons
 * once the user scrolls to the bottom of any page.
 */
export function useFooterInView(): boolean {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    let intersectionObserver: IntersectionObserver | null = null

    const attach = (footer: Element) => {
      intersectionObserver = new IntersectionObserver(
        ([entry]) => setInView(entry.isIntersecting),
        { rootMargin: '0px 0px -10% 0px' }
      )
      intersectionObserver.observe(footer)
    }

    const footer = document.querySelector('footer[aria-label="Site footer"]')
    if (footer) {
      attach(footer)
      return () => intersectionObserver?.disconnect()
    }

    // Footer's mount is intentionally delayed on first load (see App.tsx) to
    // avoid a layout-shift jump, so it may not exist yet when this runs.
    const mutationObserver = new MutationObserver(() => {
      const el = document.querySelector('footer[aria-label="Site footer"]')
      if (el) {
        attach(el)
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
