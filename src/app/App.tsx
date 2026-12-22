import { useState } from 'react'
import { type Temple } from '../api'
import { ErrorState, LoadingState } from '../components/StateMessages'
import { Cart } from '../features/cart/Cart'
import { clearCart } from '../features/cart/cartSlice'
import { ItemsList } from '../features/items/ItemsList'
import { OrderForm } from '../features/order/OrderForm'
import { useTemples } from '../features/temples/queries'
import { TemplePicker } from '../features/temples/TemplePicker'
import { viewStatus } from '../lib/queryStatus'
import { useAppDispatch, useAppSelector } from './hooks'

export default function App() {
  const templesQuery = useTemples()
  const status = viewStatus(templesQuery)
  const temples = templesQuery.data
  const cartTempleId = useAppSelector((state) => state.cart.templeId)
  const [selectedTempleId, setSelectedTempleId] = useState<string>()

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-300 bg-white">
        <h1 className="mx-auto max-w-5xl px-4 py-4 text-xl font-semibold">TDB Prasadam Pre-order</h1>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        {status === 'loading' && <LoadingState label="Loading temples…" />}
        {status === 'error' && (
          <ErrorState
            message="We could not load the temples. Please try again."
            onRetry={() => void templesQuery.refetch()}
          />
        )}
        {status === 'success' && temples && (
          <TempleOrdering
            temples={temples}
            // After a refresh the temple of the saved cart is shown first.
            templeId={selectedTempleId ?? cartTempleId ?? temples[0]?.id}
            onTempleChange={setSelectedTempleId}
          />
        )}
      </main>
    </div>
  )
}

interface TempleOrderingProps {
  temples: Temple[]
  templeId: string | undefined
  onTempleChange: (templeId: string) => void
}

function TempleOrdering({ temples, templeId, onTempleChange }: TempleOrderingProps) {
  const dispatch = useAppDispatch()
  const cartLineCount = useAppSelector((state) => state.cart.lines.length)
  const [pendingTempleId, setPendingTempleId] = useState<string>()

  if (!templeId) return <p>No temples are available right now.</p>

  const nameOf = (id: string) => temples.find((t) => t.id === id)?.name ?? id
  const pendingTemple = pendingTempleId && pendingTempleId !== templeId ? pendingTempleId : undefined

  function handleTempleChange(nextTempleId: string) {
    // A cart holds one temple's items, so changing temple would throw them away: ask first.
    if (cartLineCount > 0) setPendingTempleId(nextTempleId)
    else onTempleChange(nextTempleId)
  }

  function confirmSwitch() {
    if (!pendingTemple) return
    dispatch(clearCart())
    onTempleChange(pendingTemple)
    setPendingTempleId(undefined)
  }

  return (
    <>
      <TemplePicker temples={temples} value={templeId} onChange={handleTempleChange} />

      {pendingTemple && (
        <section
          aria-labelledby="switch-heading"
          className="space-y-3 rounded-lg border border-amber-400 bg-amber-50 p-4 text-amber-950"
        >
          <h2 id="switch-heading" className="font-semibold">
            Switch to {nameOf(pendingTemple)}?
          </h2>
          <p>Your cart has items from {nameOf(templeId)}. A cart can hold items of one temple only, so it will be emptied.</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={confirmSwitch}
              className="rounded-md bg-amber-800 px-4 py-2 text-sm font-medium text-white hover:bg-amber-900"
            >
              Empty cart and switch
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => setPendingTempleId(undefined)}
              className="rounded-md border border-stone-500 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-100"
            >
              Keep my cart
            </button>
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {/* `key` resets the search box when the temple changes. */}
          <ItemsList key={templeId} templeId={templeId} />
        </div>
        <div className="space-y-6">
          <Cart />
          {cartLineCount > 0 && (
            // The form is for one temple's counters; it starts fresh when the temple changes.
            // Placing the order is the next problem (P3), so nothing is sent yet.
            <OrderForm key={templeId} templeId={templeId} onSubmit={() => {}} />
          )}
        </div>
      </div>
    </>
  )
}
