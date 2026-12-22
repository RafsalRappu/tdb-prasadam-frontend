import { useQuery } from '@tanstack/react-query'
import { getTemples } from '../../api'

export const templeKeys = { all: ['temples'] as const }

export function useTemples() {
  return useQuery({ queryKey: templeKeys.all, queryFn: getTemples, staleTime: 10 * 60_000 })
}
