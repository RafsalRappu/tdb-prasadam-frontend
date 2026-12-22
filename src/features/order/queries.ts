import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { getCounters } from '../../api'

export const counterKeys = { byTemple: (templeId: string) => ['counters', templeId] as const }

const COUNTERS_STALE_TIME = 10 * 60_000

export function useCounters(templeId: string) {
  return useQuery({
    queryKey: counterKeys.byTemple(templeId),
    queryFn: () => getCounters(templeId),
    staleTime: COUNTERS_STALE_TIME,
  })
}

// Loads the counters before the form is shown, so it opens without waiting.
export function usePrefetchCounters(templeId: string) {
  const queryClient = useQueryClient()
  return useCallback(() => {
    void queryClient.prefetchQuery({
      queryKey: counterKeys.byTemple(templeId),
      queryFn: () => getCounters(templeId),
      staleTime: COUNTERS_STALE_TIME,
    })
  }, [queryClient, templeId])
}
