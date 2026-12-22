import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { Provider } from 'react-redux'
import { createQueryClient } from '../app/queryClient'
import { createAppStore } from '../app/store'

/** Renders with a fresh Redux store and React Query cache, like main.tsx does. */
export function renderWithProviders(ui: ReactElement) {
  const store = createAppStore()
  const queryClient = createQueryClient({ retries: false })
  const result = render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
    </Provider>,
  )
  return { store, queryClient, ...result }
}
