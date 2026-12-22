import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Provider } from 'react-redux'
import type { AppStore } from './store'

interface Props {
  store: AppStore
  queryClient: QueryClient
  children: ReactNode
}

export function AppProviders({ store, queryClient, children }: Props) {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </Provider>
  )
}
