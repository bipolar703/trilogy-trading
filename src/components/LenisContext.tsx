import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import type Lenis from 'lenis'

// The context holds the live Lenis instance (or null before it mounts).
const LenisContext = createContext<Lenis | null>(null)

/** Wrap the app (or any sub-tree) to make the Lenis instance available. */
export function LenisProvider({
  children,
  lenis,
}: {
  children: ReactNode
  lenis: Lenis | null
}) {
  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}

/**
 * Returns the nearest Lenis instance provided by <SmoothScroll>.
 * Returns null when called outside the provider or before Lenis has
 * initialised — callers must handle the null case gracefully.
 */
export function useLenis(): Lenis | null {
  return useContext(LenisContext)
}
