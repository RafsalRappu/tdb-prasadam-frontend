import { useCallback, useMemo } from 'react'
import { useSearchParams, type NavigateOptions } from 'react-router-dom'
import { parseItemsParams, toSearchParams } from './itemsParams'

// The temple, the search text and the page live in the URL, so a refresh, the back button and a shared link all work
export function useItemsParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = useMemo(() => parseItemsParams(searchParams), [searchParams])

  // another temple starts with an empty search on the first page
  const setTemple = useCallback(
    (templeId: string, options?: NavigateOptions) => {
      setSearchParams(toSearchParams({ templeId, search: '', page: 1 }), options)
    },
    [setSearchParams],
  )

  // a new search always goes back to the first page. It replaces the entry, so each letter is not a step in the history
  const setSearch = useCallback(
    (search: string) => {
      setSearchParams((current) => toSearchParams({ ...parseItemsParams(current), search, page: 1 }), { replace: true })
    },
    [setSearchParams],
  )

  const setPage = useCallback(
    (page: number, options?: NavigateOptions) => {
      setSearchParams((current) => toSearchParams({ ...parseItemsParams(current), page }), options)
    },
    [setSearchParams],
  )

  return { ...params, setTemple, setSearch, setPage }
}
