import { useCallback, useEffect, useRef, useState } from 'react'
import type Lenis from 'lenis'
import { LenisProvider } from './LenisContext'
import { useVisibilityChange } from '@/hooks/useVisibilityChange'
import { scrollY as scrollYMV, scrollProgress } from '@/lib/scrollMotionValues'

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)
  // Ref holds the same instance — lets the visibility callback always access the
  // current Lenis without capturing a stale state value in its closure.
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    // Touch devices have native momentum scroll that's already smooth and
    // GPU-optimised by the OS — Lenis intercepts touch events and adds a
    // constant RAF loop that hurts mobile performance without any benefit.
    // Guard FIRST, then import the lib: the ~Lenis bundle never reaches the
    // critical path on phones (it used to ship in the main chunk regardless).
    if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
      // Touch devices skip Lenis — keep scrollMotionValues in sync via native events
      // so scroll-linked animations (progress bar, process thread) still work on mobile.
      const updateScroll = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        scrollYMV.set(window.scrollY)
        scrollProgress.set(max > 0 ? window.scrollY / max : 0)
      }
      window.addEventListener('scroll', updateScroll, { passive: true })
      return () => window.removeEventListener('scroll', updateScroll)
    }

    let instance: Lenis | null = null
    let rafId = 0
    let cancelled = false

    import('lenis').then(({ default: LenisCtor }) => {
      if (cancelled) return

      instance = new LenisCtor({
        duration: 0.72,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.8,
      })

      // Reset to top immediately on init — guards against any scroll offset the
      // browser set before history.scrollRestoration='manual' took effect.
      if (window.scrollY !== 0) {
        instance.scrollTo(0, { immediate: true })
      }

      lenisRef.current = instance
      setLenis(instance)

      instance.on('scroll', ({ scroll, progress }: { scroll: number; progress: number }) => {
        scrollYMV.set(scroll)
        scrollProgress.set(progress)
      })

      const active = instance
      function raf(time: number) {
        active.raf(time)
        // Only re-schedule while the tab is visible — stops the loop dead on hide.
        if (!document.hidden) rafId = requestAnimationFrame(raf)
      }
      rafId = requestAnimationFrame(raf)
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(rafId)
      instance?.destroy()
      lenisRef.current = null
      setLenis(null)
    }
  }, [])

  // Restart the RAF loop when the tab becomes visible again.
  // Uses lenisRef (not state) so the callback is stable and always reads the
  // current instance — no stale-closure risk.
  useVisibilityChange(useCallback((hidden: boolean) => {
    if (!hidden && lenisRef.current) {
      const active = lenisRef.current
      requestAnimationFrame(function raf(time: number) {
        active.raf(time)
        if (!document.hidden) requestAnimationFrame(raf)
      })
    }
  }, [])) // stable — lenisRef.current is read at call time, not captured

  return <LenisProvider lenis={lenis}>{children}</LenisProvider>
}
