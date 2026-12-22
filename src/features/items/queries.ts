import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getItems } from '../../api'
import { ITEMS_PAGE_SIZE } from './itemsParams'

export const itemKeys = {
  list: (templeId: string, search: string, page: number) => ['items', templeId, 'list', search, page] as const,
  // the items of a cart, to check its lines
  cart: (templeId: string, ids: string[]) => ['items', templeId, 'cart', ids] as const,
}

export function useItems(templeId: string, search: string, page: number) {
  return useQuery({
    queryKey: itemKeys.list(templeId, search, page),
    queryFn: () => getItems(templeId, { search, page, pageSize: ITEMS_PAGE_SIZE }),
    // the old page stays on screen while the next one loads
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  })
}
