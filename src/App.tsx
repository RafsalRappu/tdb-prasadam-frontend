import { useState } from 'react'
import { getTemples } from './api'
import { ItemsList } from './components/ItemsList'
import { ErrorState, LoadingState } from './components/StateMessages'
import { TemplePicker } from './components/TemplePicker'
import { useAsync } from './hooks/useAsync'

export default function App() {
  const { state, retry } = useAsync(getTemples)
  const [selectedTempleId, setSelectedTempleId] = useState<string>()

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-300 bg-white">
        <h1 className="mx-auto max-w-3xl px-4 py-4 text-xl font-semibold">TDB Prasadam Pre-order</h1>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        {state.status === 'loading' && <LoadingState label="Loading temples…" />}
        {state.status === 'error' && (
          <ErrorState message="We could not load the temples. Please try again." onRetry={retry} />
        )}
        {state.status === 'success' && (
          <TempleOrdering
            temples={state.data}
            templeId={selectedTempleId ?? state.data[0]?.id}
            onTempleChange={setSelectedTempleId}
          />
        )}
      </main>
    </div>
  )
}

interface TempleOrderingProps {
  temples: Awaited<ReturnType<typeof getTemples>>
  templeId: string | undefined
  onTempleChange: (templeId: string) => void
}

function TempleOrdering({ temples, templeId, onTempleChange }: TempleOrderingProps) {
  if (!templeId) return <p>No temples are available right now.</p>

  return (
    <>
      <TemplePicker temples={temples} value={templeId} onChange={onTempleChange} />
      {/* `key` resets the search box when the temple changes. */}
      <ItemsList key={templeId} templeId={templeId} />
    </>
  )
}
