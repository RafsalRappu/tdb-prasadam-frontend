import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '../api'

const MAX_RETRIES = 2

// Only network errors are worth retrying. A validation or "not found" error
// would fail the same way again, so show it straight away.
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.code !== 'NETWORK') return false
  return failureCount < MAX_RETRIES
}

// 1s, 2s, 4s... but never more than 8s
export function retryDelay(attempt: number): number {
  return Math.min(1000 * 2 ** attempt, 8000)
}

interface Options {
  // tests turn retries off so an error shows up straight away
  retries?: boolean
}

export function createQueryClient({ retries = true }: Options = {}): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: retries ? shouldRetry : false,
        retryDelay,
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  })
}
