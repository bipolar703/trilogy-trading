import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

NProgress.configure({ showSpinner: false, speed: 400, minimum: 0.1 })

export default function NavigationProgress() {
  const location = useLocation()
  useEffect(() => {
    NProgress.start()
    const id = requestAnimationFrame(() => NProgress.done())
    return () => cancelAnimationFrame(id)
  }, [location.pathname])
  return null
}
