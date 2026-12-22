import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App'
import { AppProviders } from './app/providers'
import { createQueryClient } from './app/queryClient'
import { createAppStore } from './app/store'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders store={createAppStore()} queryClient={createQueryClient()}>
      <App />
    </AppProviders>
  </StrictMode>,
)
