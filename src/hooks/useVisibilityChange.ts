import { useEffect } from 'react'

/**
 * Fires `onChange(hidden)` whenever the tab visibility changes.
 * Cleans up automatically on unmount.
 */
export function useVisibilityChange(onChange: (hidden: boolean) => void): void {
  useEffect(() => {
    const handler = () => onChange(document.hidden)
    document.addEventListener('visibilitychange', handler)
    return () => document.removeEventListener('visibilitychange', handler)
  }, [onChange])
}
