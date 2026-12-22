import { ErrorBoundary } from '../components/ErrorBoundary'
import { OfflineBanner } from '../components/OfflineBanner'
import { OrderingPage } from './OrderingPage'

export default function App() {
  return (
    <ErrorBoundary>
      <div className="min-h-dvh bg-stone-50 text-stone-900">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-20 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <OfflineBanner />
        <header className="border-b border-stone-300 bg-white">
          <h1 className="mx-auto max-w-5xl px-4 py-4 text-lg font-semibold sm:text-xl">TDB Prasadam Pre-order</h1>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-6 pb-28 outline-none lg:pb-8">
          <OrderingPage />
        </main>
      </div>
    </ErrorBoundary>
  )
}
