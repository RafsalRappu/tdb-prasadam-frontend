import { useQuery } from '@tanstack/react-query'
import { getItems } from '../../api'

export const itemKeys = { byTemple: (templeId: string) => ['items', templeId] as const }

export function useItems(templeId: string) {
  return useQuery({
    queryKey: itemKeys.byTemple(templeId),
    queryFn: () => getItems(templeId),
    staleTime: 60_000,
  })
}
