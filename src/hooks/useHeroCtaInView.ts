import { useEffect, useState } from 'react'

/**
 * True while a page's primary controls ([data-hero-ctas]) are in the
 * viewport. Fixed-position overlays (Trade Desk toggle, WhatsApp button) use
 * this to get out of the way — on short mobile viewports the hero's stacked
 * CTA buttons land in the same fixed bottom band, and the widget otherwise
 * sits on top of "Request a Quote" or the product catalog filters.
 */
export function useHeroCtaInView(): boolean {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const visibility = new Map<Element, boolean>()
    const update = () => setInView([...visibility.values()].some(Boolean))
    const intersectionObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (visibility.has(entry.target)) visibility.set(entry.target, entry.isIntersecting)
      }
      update()
    })
    // Keep following controls across lazy mounts and client-side navigation.
    const syncTargets = () => {
      const targets = new Set(document.querySelectorAll('[data-hero-ctas]'))
      for (const element of visibility.keys()) {
        if (!targets.has(element)) {
          intersectionObserver.unobserve(element)
          visibility.delete(element)
        }
      }
      for (const element of targets) {
        if (!visibility.has(element)) {
          visibility.set(element, false)
          intersectionObserver.observe(element)
        }
      }
      update()
    }
    syncTargets()
    const mutationObserver = new MutationObserver(syncTargets)
    mutationObserver.observe(document.body, { childList: true, subtree: true })
    return () => {
      mutationObserver.disconnect()
      intersectionObserver.disconnect()
    }
  }, [])

  return inView
}
