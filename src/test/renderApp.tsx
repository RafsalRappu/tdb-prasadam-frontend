import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { AppProviders } from '../app/providers'
import { createQueryClient } from '../app/queryClient'
import { createAppStore } from '../app/store'

// Same providers as main.tsx, but a fresh store and cache for every test
export function renderWithProviders(ui: ReactElement) {
  const store = createAppStore()
  const queryClient = createQueryClient({ retries: false })
  const result = render(
    <AppProviders store={store} queryClient={queryClient}>
      {ui}
    </AppProviders>,
  )
  return { store, queryClient, ...result }
}
