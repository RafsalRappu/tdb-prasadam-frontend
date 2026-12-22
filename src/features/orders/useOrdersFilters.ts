import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { parseOrdersParams, toSearchParams, type OrdersFilters } from './ordersParams'

type FilterChanges = Partial<Omit<OrdersFilters, 'page'>>

// The filters and the page live in the URL, so a refresh, the back button and a shared link all work
export function useOrdersFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseOrdersParams(searchParams), [searchParams])

  // changing a filter always goes back to the first page
  const setFilters = useCallback(
    (changes: FilterChanges) => {
      setSearchParams((current) => toSearchParams({ ...parseOrdersParams(current), ...changes, page: 1 }))
    },
    [setSearchParams],
  )

  const setPage = useCallback(
    (page: number, options: { replace?: boolean } = {}) => {
      setSearchParams((current) => toSearchParams({ ...parseOrdersParams(current), page }), options)
    },
    [setSearchParams],
  )

  const clearFilters = useCallback(() => setSearchParams(new URLSearchParams()), [setSearchParams])

  return { filters, setFilters, setPage, clearFilters }
}
