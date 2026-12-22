import { QueryClient } from '@tanstack/react-query'

/**
 * `retry: false` so a failed call shows the error box straight away and the
 * devotee decides to press "Try again" (the mock API fails on purpose ~10% of the time).
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false },
    },
  })
}
