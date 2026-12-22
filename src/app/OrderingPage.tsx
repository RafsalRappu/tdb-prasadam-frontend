import { useState } from 'react'
import type { Temple } from '../api'
import { ErrorState, LoadingState } from '../components/StateMessages'
import { Button } from '../components/ui/Button'
import { Cart } from '../features/cart/Cart'
import { CartBar } from '../features/cart/CartBar'
import { clearCart } from '../features/cart/cartSlice'
import { ItemsList } from '../features/items/ItemsList'
import { OrderForm } from '../features/order/OrderForm'
import { useTemples } from '../features/temples/queries'
import { TemplePicker } from '../features/temples/TemplePicker'
import { viewStatus } from '../lib/queryStatus'
import { useAppDispatch, useAppSelector } from './hooks'

export function OrderingPage() {
  const templesQuery = useTemples()
  const status = viewStatus(templesQuery)
  const temples = templesQuery.data
  const cartTempleId = useAppSelector((state) => state.cart.templeId)
  const [selectedTempleId, setSelectedTempleId] = useState<string>()

  return (
    <div className="space-y-6">
      {status === 'loading' && <LoadingState label="Loading temples…" />}
      {status === 'error' && (
        <ErrorState message="We could not load the temples. Please try again." onRetry={() => void templesQuery.refetch()} />
      )}
      {status === 'success' && temples && (
        <TempleOrdering
          temples={temples}
          // after a refresh, start on the temple of the saved cart
          templeId={selectedTempleId ?? cartTempleId ?? temples[0]?.id}
          onTempleChange={setSelectedTempleId}
        />
      )}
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
    // a cart has items of one temple only, so ask before throwing it away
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
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200">
        <TemplePicker temples={temples} value={templeId} onChange={handleTempleChange} />
      </div>

      {pendingTemple && (
        <section
          aria-labelledby="switch-heading"
          className="space-y-3 rounded-2xl bg-amber-50 p-4 text-amber-950 ring-1 ring-amber-400"
        >
          <h2 id="switch-heading" className="font-semibold">
            Switch to {nameOf(pendingTemple)}?
          </h2>
          <p>Your cart has items from {nameOf(templeId)}. A cart can have items of one temple only, so it will be emptied.</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={confirmSwitch}>Empty cart and switch</Button>
            <Button variant="secondary" autoFocus onClick={() => setPendingTempleId(undefined)}>
              Keep my cart
            </Button>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
        {/* the key clears the search box when the temple changes */}
        <ItemsList key={templeId} templeId={templeId} />
        <div className="space-y-6 lg:sticky lg:top-4">
          <Cart />
          {/* the form is per temple (counters), so it starts empty when the temple changes */}
          {/* the order is sent in the next step, nothing happens on submit yet */}
          {cartLineCount > 0 && <OrderForm key={templeId} templeId={templeId} onSubmit={() => {}} />}
        </div>
      </div>

      <CartBar />
    </>
  )
}
