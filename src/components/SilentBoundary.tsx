import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

/** Renders nothing if a child throws — used to suppress non-critical render errors. */
export default class SilentBoundary extends Component<Props, { error: boolean }> {
  state = { error: false }
  static getDerivedStateFromError() { return { error: true } }
  render() { return this.state.error ? null : this.props.children }
}
