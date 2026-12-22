import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { getCounters, getItems, getTemples } from './index'

export function useTemples() {
  return useQuery({ queryKey: ['temples'], queryFn: getTemples })
}

export function useItems(templeId: string) {
  return useQuery({ queryKey: ['items', templeId], queryFn: () => getItems(templeId) })
}

export function useCounters(templeId: string | undefined) {
  return useQuery({
    queryKey: ['counters', templeId],
    queryFn: () => getCounters(templeId!),
    enabled: Boolean(templeId),
  })
}

export type QueryStatus = 'loading' | 'error' | 'success'

/**
 * What the screen should show for a query. Data that is already there counts as
 * success, and pressing "Try again" after an error goes back to loading.
 */
export function viewStatus(query: UseQueryResult): QueryStatus {
  if (query.data !== undefined) return 'success'
  if (query.isError && !query.isFetching) return 'error'
  return 'loading'
}
