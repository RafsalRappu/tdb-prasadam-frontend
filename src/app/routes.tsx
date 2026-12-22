import type { RouteObject } from 'react-router-dom'
import { LoadingState } from '../components/StateMessages'
import { AppLayout } from './AppLayout'
import { HomePage } from './HomePage'
import { NotFoundPage } from './NotFoundPage'
import { RouteError } from './RouteError'

// The items page is part of the main bundle. The cart and the order form (with its form libraries)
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
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
