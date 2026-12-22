import type { ReactNode } from 'react'
import { Button } from './ui/Button'

// Grey rows about the size of the real ones, so the page does not jump when data arrives
export function LoadingState({ label, rows = 4 }: { label: string; rows?: number }) {
  return (
    <div role="status" aria-live="polite" className="space-y-2.5">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, n) => (
        <div key={n} aria-hidden="true" className="h-[4.5rem] rounded-2xl bg-stone-200/80 motion-safe:animate-pulse" />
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
    <div role="alert" className="rounded-2xl bg-red-50 p-4 text-red-900 ring-1 ring-red-300">
      <p className="font-medium">{message}</p>
      <Button variant="danger" className="mt-3" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-stone-400 bg-white/60 p-6 text-center text-stone-700">
      {children}
    </p>
  )
}
