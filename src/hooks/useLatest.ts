import { useEffect, useRef } from 'react'

/**
 * Returns a ref that always holds the latest value of `value`.
 * Use this to read current props/state inside a stable callback
 * registered once on mount (avoids stale-closure bugs without
 * re-registering the listener).
 */
export function useLatest<T>(value: T) {
  const ref = useRef(value)
  useEffect(() => { ref.current = value }, [value])
  return ref
}
