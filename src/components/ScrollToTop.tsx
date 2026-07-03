import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useLenis } from './LenisContext'

export default function ScrollToTop() {
  const { pathname } = useLocation()
  const lenis = useLenis()

  useEffect(() => {
    if (lenis) {
      // Delegate to Lenis so it stays in sync with its own scroll position.
      // `immediate: true` skips the easing animation; `force: true` ensures
      // the jump fires even if Lenis is currently mid-scroll.
      lenis.scrollTo(0, { immediate: true, force: true })
    } else {
      // Fallback for SSR or before Lenis initialises.
      // `behavior: 'instant'` bypasses scroll-behavior:smooth so there's no
      // visible animated slide-to-top when the fallback path is taken.
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [pathname, lenis])

  return null
}
