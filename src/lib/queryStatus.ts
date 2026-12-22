import type { UseQueryResult } from '@tanstack/react-query'

export type QueryStatus = 'loading' | 'error' | 'success'

// Cached data always counts as success, even if a refetch failed.
// After "Try again" it goes back to loading.
export function viewStatus(query: UseQueryResult): QueryStatus {
  if (query.data !== undefined) return 'success'
  if (query.isError && !query.isFetching) return 'error'
  return 'loading'
}
