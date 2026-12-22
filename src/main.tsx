import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router-dom'
import App from './app/App'
import { AppProviders } from './app/providers'
import { createQueryClient } from './app/queryClient'
import { routes } from './app/routes'
import { createAppStore } from './app/store'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders store={createAppStore()} queryClient={createQueryClient()}>
      <App router={createBrowserRouter(routes)} />
    </AppProviders>
  </StrictMode>,
)
