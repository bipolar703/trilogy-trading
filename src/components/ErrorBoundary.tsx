import { Component, type ReactNode } from 'react'
import { trackError } from '@/lib/analytics'

interface Props {
  children: ReactNode
  /** Render nothing on error instead of the full-page fallback — for non-critical sections. */
  silent?: boolean
}

interface State {
  hasError: boolean
  error: Error | null
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error) {
    // A silent boundary only hides a non-critical section; the page survives.
    trackError(error, !this.props.silent)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.silent) return null
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-navy-950 px-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center mb-6">
            <span className="text-gold-400 text-2xl font-black">!</span>
          </div>
          <h1 className="text-white font-display font-bold text-2xl mb-3">Something went wrong</h1>
          <p className="text-white/55 text-sm mb-4 max-w-sm">
            An unexpected error occurred. Please refresh the page or contact us if the problem persists.
          </p>
          {import.meta.env.DEV && this.state.error && (
            <pre className="text-red-400 text-xs mb-6 max-w-lg text-left bg-white/5 p-3 rounded-lg overflow-auto">
              {this.state.error.message}
            </pre>
          )}
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 rounded-xl bg-gold-500 text-black text-xs font-black uppercase tracking-widest hover:bg-gold-400 transition-colors"
          >
            Refresh Page
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
