import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { getItems } from '../../api'
import { useAppDispatch, useAppStore } from '../../app/hooks'
import { itemKeys } from '../items/queries'
import { syncWithCatalog } from './cartSlice'

// Asks the server about the items in the cart when the cart or order page opens, and takes out
// items that are not on sale any more and updates prices. The list on the home page only has
// one page, so the cart cannot be checked there.
export function useCartSync() {
  const dispatch = useAppDispatch()
  const store = useAppStore()
  // The cart as it was when the page opened. Removing a line here does not need another call.
  const [{ templeId, ids }] = useState(() => {
    const { templeId, lines } = store.getState().cart
    return { templeId, ids: lines.map((l) => l.itemId).sort() }
  })

  const query = useQuery({
    queryKey: itemKeys.cart(templeId ?? '', ids),
    queryFn: () => getItems(templeId!, { ids, pageSize: ids.length }),
    enabled: templeId !== null && ids.length > 0,
    staleTime: 60_000,
  })

  const items = query.data?.items
  useEffect(() => {
    if (templeId && items) dispatch(syncWithCatalog({ templeId, items }))
  }, [dispatch, templeId, items])
}
