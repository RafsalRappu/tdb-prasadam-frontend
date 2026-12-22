import type { RouteObject } from 'react-router-dom'
import { LoadingState } from '../components/StateMessages'
import { AppLayout } from './AppLayout'
import { HomePage } from './HomePage'
import { NotFoundPage } from './NotFoundPage'
import { OrderConfirmedPage } from './OrderConfirmedPage'
import { RouteError } from './RouteError'

// The items page and the confirmation are part of the main bundle (the confirmation must never fail to
// open once an order is placed). The cart, the order form (with its form libraries) and the order list
// are loaded when someone opens them.
export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    errorElement: <RouteError />,
    // shown while the page that was asked for is still loading
    HydrateFallback: () => <LoadingState label="Loading the page…" rows={3} />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'cart', lazy: async () => ({ Component: (await import('./CartPage')).CartPage }) },
      { path: 'order', lazy: async () => ({ Component: (await import('./OrderPage')).OrderPage }) },
      { path: 'order/confirmed', element: <OrderConfirmedPage /> },
      {
        path: 'orders',
        lazy: async () => ({ Component: (await import('../features/orders/OrdersPage')).OrdersPage }),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
