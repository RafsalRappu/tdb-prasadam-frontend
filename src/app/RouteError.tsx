import { useEffect } from 'react'
import { useRouteError } from 'react-router-dom'
import { CrashMessage } from '../components/ErrorBoundary'

// Shown when a page fails to load or crashes, for example when a new
// version was published while the page was open.
export function RouteError() {
  const error = useRouteError()
  useEffect(() => console.error(error), [error])
  return <CrashMessage />
}
