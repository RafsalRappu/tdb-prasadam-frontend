import type { ReactNode } from 'react'
import { Button } from './ui/Button'

interface LoadingStateProps {
  label: string
  rows?: number
  /** tiles in a grid, for a list of cards */
  grid?: boolean
}

// Grey blocks about the size of the real ones, so the page does not jump when data arrives
export function LoadingState({ label, rows = 4, grid = false }: LoadingStateProps) {
  return (
    <div role="status" aria-live="polite" className={grid ? 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4' : 'space-y-2.5'}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, n) => (
        <div
          key={n}
          aria-hidden="true"
          className={`rounded-xl bg-brand-100 motion-safe:animate-pulse ${grid ? 'h-52 sm:h-60' : 'h-[4.5rem]'}`}
        />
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
    <div role="alert" className="rounded-xl bg-red-50 p-4 text-red-900 ring-1 ring-red-300">
      <p className="font-medium">{message}</p>
      <Button variant="danger" className="mt-3" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-brand-400 bg-brand-50 p-6 text-center text-stone-700">
      {children}
    </p>
  )
}
