interface LoadingStateProps {
  label: string
}

/** Skeleton rows plus a text label announced to screen readers. */
export function LoadingState({ label }: LoadingStateProps) {
  return (
    <div role="status" aria-live="polite" className="space-y-2">
      <span className="sr-only">{label}</span>
      {[0, 1, 2, 3].map((n) => (
        <div key={n} aria-hidden="true" className="h-14 animate-pulse rounded-lg bg-stone-200" />
      ))}
    </div>
  )
}

interface ErrorStateProps {
  message: string
  onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-900">
      <p className="font-medium">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
      >
        Try again
      </button>
    </div>
  )
}

interface EmptyStateProps {
  children: React.ReactNode
}

export function EmptyState({ children }: EmptyStateProps) {
  return <p className="rounded-lg border border-dashed border-stone-300 p-6 text-center text-stone-700">{children}</p>
}
