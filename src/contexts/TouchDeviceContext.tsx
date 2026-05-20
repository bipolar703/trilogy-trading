import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

const TOUCH_MQ = '(hover: none) and (pointer: coarse)'

const TouchDeviceContext = createContext(false)

export function TouchDeviceProvider({ children }: { children: ReactNode }) {
  const [isTouch, setIsTouch] = useState(
    () => typeof window !== 'undefined' ? window.matchMedia(TOUCH_MQ).matches : false
  )

  useEffect(() => {
    const mq = window.matchMedia(TOUCH_MQ)
    const handler = (e: MediaQueryListEvent) => setIsTouch(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  return <TouchDeviceContext.Provider value={isTouch}>{children}</TouchDeviceContext.Provider>
}

export function useTouchDevice(): boolean {
  return useContext(TouchDeviceContext)
}
