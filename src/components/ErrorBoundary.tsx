import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  failed: boolean
}

// Catches errors thrown while rendering, so one broken part does not leave a blank page
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children

    return <CrashMessage />
  }
}

export function CrashMessage() {
  return (
    <div role="alert" className="mx-auto mt-16 max-w-md space-y-4 rounded-2xl bg-red-50 p-6 text-center ring-1 ring-red-300">
      <h1 className="text-lg font-semibold text-red-900">Something went wrong</h1>
      <p className="text-red-900">Please reload the page. Your cart is saved.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="min-h-11 rounded-xl bg-red-700 px-5 py-2 font-medium text-white shadow-sm hover:bg-red-800"
      >
        Reload page
      </button>
    </div>
  )
}
