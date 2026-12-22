import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelOrder, getOrders, type Order, type Page } from '../../api'
import { ORDERS_PAGE_SIZE, type OrdersFilters } from './ordersParams'

export const orderKeys = {
  all: ['orders'] as const,
  list: (filters: OrdersFilters) => ['orders', filters] as const,
}

export function useOrders(filters: OrdersFilters) {
  return useQuery({
    queryKey: orderKeys.list(filters),
    queryFn: () => getOrders({ ...filters, pageSize: ORDERS_PAGE_SIZE }),
    // the old page stays on screen while the next one loads
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (orderId: string) => cancelOrder(orderId),
    onSuccess: (updated) => {
      // show the new status straight away in every list we have
      queryClient.setQueriesData<Page<Order>>({ queryKey: orderKeys.all }, (page) =>
        page && { ...page, items: page.items.map((order) => (order.id === updated.id ? updated : order)) },
      )
      // then reload the lists, so for example a "Placed" filter drops the cancelled order
      void queryClient.invalidateQueries({ queryKey: orderKeys.all })
    },
  })
}
