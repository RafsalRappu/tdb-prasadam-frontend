import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useRef } from 'react'
import { createOrder, getCounters, type CreateOrderRequest } from '../../api'
import { useAppDispatch } from '../../app/hooks'
import { newId } from '../../lib/id'
import { clearCart } from '../cart/cartSlice'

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

export type OrderRequest = Omit<CreateOrderRequest, 'idempotencyKey'>

// Places the order. Trying the same order again sends the same key, so if the first try did get
// through (and only the answer was lost) the server gives back that order and no second one is made.
// A changed order (other items, other details) is a different order and gets a new key.
export function usePlaceOrder() {
  const dispatch = useAppDispatch()
  const lastTry = useRef<{ signature: string; key: string } | undefined>(undefined)

  return useMutation({
    mutationFn: (request: OrderRequest) => {
      const signature = JSON.stringify(request)
      if (lastTry.current?.signature !== signature) lastTry.current = { signature, key: newId() }
      return createOrder({ ...request, idempotencyKey: lastTry.current.key })
    },
    // This runs even when the devotee has left the page by then, so an order that was placed never stays in the cart.
    onSuccess: () => {
      dispatch(clearCart())
    },
  })
}
