import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { createMemoryRouter, type InitialEntry } from 'react-router-dom'
import App from '../app/App'
import { AppProviders } from '../app/providers'
import { createQueryClient } from '../app/queryClient'
import { routes } from '../app/routes'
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

// The whole app at a route, like a browser would show it. `route` is the path and query, e.g. '/?page=2',
// or an object with a `state` too, like the browser keeps for a page opened again after a refresh
export function renderApp(route: InitialEntry = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [route] })
  return { router, ...renderWithProviders(<App router={router} />) }
}
