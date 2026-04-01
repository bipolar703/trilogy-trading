import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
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

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#050d1a] px-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center mb-6">
            <span className="text-gold-400 text-2xl font-black">!</span>
          </div>
          <h1 className="text-white font-display font-bold text-2xl mb-3">Something went wrong</h1>
          <p className="text-white/40 text-sm mb-8 max-w-sm">
            An unexpected error occurred. Please refresh the page or contact us if the problem persists.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 rounded-xl bg-gold-500 text-black text-[11px] font-black uppercase tracking-widest hover:bg-gold-400 transition-colors"
          >
            Refresh Page
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
