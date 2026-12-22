import { ErrorBoundary } from '../components/ErrorBoundary'
import { OfflineBanner } from '../components/OfflineBanner'
import { OrderingPage } from './OrderingPage'

export default function App() {
  return (
    <ErrorBoundary>
      <div className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-20 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <OfflineBanner />
        <header className="bg-gradient-to-br from-amber-950 via-amber-900 to-amber-800 text-white">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:py-9">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">TDB Prasadam Pre-order</h1>
            <p className="mt-1.5 max-w-xl text-amber-100">
              Choose a temple, pay in advance and collect your prasadam at the counter on the day you pick.
            </p>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6 pb-28 outline-none sm:py-8 lg:pb-10">
          <OrderingPage />
        </main>
      </div>
    </ErrorBoundary>
  )
}
