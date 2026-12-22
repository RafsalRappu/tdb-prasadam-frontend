import type { ComponentProps } from 'react'
import { RouterProvider } from 'react-router-dom'
import { ErrorBoundary } from '../components/ErrorBoundary'

interface AppProps {
  router: ComponentProps<typeof RouterProvider>['router']
}

export default function App({ router }: AppProps) {
  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  )
}
