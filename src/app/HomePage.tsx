import type { Temple } from '../api'
import { ErrorState, LoadingState } from '../components/StateMessages'
import { Button } from '../components/ui/Button'
import { CartBar } from '../features/cart/CartBar'
import { clearCart } from '../features/cart/cartSlice'
import { ItemsList } from '../features/items/ItemsList'
import { useItemsParams } from '../features/items/useItemsParams'
import { useTemples } from '../features/temples/queries'
import { TemplePicker } from '../features/temples/TemplePicker'
import { viewStatus } from '../lib/queryStatus'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useAppDispatch, useAppSelector } from './hooks'

export function HomePage() {
  useDocumentTitle('Prasadam')
  const templesQuery = useTemples()
  const status = viewStatus(templesQuery)
  const temples = templesQuery.data

  return (
    // items on the left, the order on the right (on a phone the order is a bar at the bottom)
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-10">
      <div className="min-w-0 space-y-6">
        <div>
          {/* shown at once, so the focus can move here before the temples load */}
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">Prasadam</h1>
          <p className="mt-2 max-w-xl text-stone-700">
            Choose a temple, pay in advance and collect your prasadam at the counter on the day you pick.
          </p>
        </div>
        {status === 'loading' && <LoadingState label="Loading temples..." />}
        {status === 'error' && (
          <ErrorState message="We could not load the temples. Please try again." onRetry={() => void templesQuery.refetch()} />
        )}
        {status === 'success' && temples && <TempleItems temples={temples} />}
      </div>
      <CartBar />
    </div>
  )
}

function TempleItems({ temples }: { temples: Temple[] }) {
  const dispatch = useAppDispatch()
  const { templeId: urlTempleId, setTemple } = useItemsParams()
  const cartTempleId = useAppSelector((state) => state.cart.templeId)

  const isKnown = (id: string | null | undefined): id is string => temples.some((t) => t.id === id)
  const cartTemple = isKnown(cartTempleId) ? cartTempleId : undefined
  // the temple in the address; without one, the temple of the saved cart; without a cart, the first temple
  const wanted = isKnown(urlTempleId) ? urlTempleId : (cartTemple ?? temples[0]?.id)

  if (!wanted) return <p>No temples are available right now.</p>

  // A cart has items of one temple only. While the devotee decides,
  // the cart's temple stays on screen.
  const switchingTo = cartTemple && cartTemple !== wanted ? wanted : undefined
  const templeId = switchingTo ? cartTemple! : wanted
  const nameOf = (id: string) => temples.find((t) => t.id === id)?.name ?? id

  return (
    <>
      <TemplePicker temples={temples} value={templeId} onChange={(id) => setTemple(id)} />

      {switchingTo && (
        <section
          aria-labelledby="switch-heading"
          className="space-y-3 rounded-xl bg-amber-50 p-4 text-amber-950 ring-1 ring-amber-400"
        >
          <h2 id="switch-heading" className="font-semibold">
            Switch to {nameOf(switchingTo)}?
          </h2>
          <p>Your cart has items from {nameOf(templeId)}. A cart can have items of one temple only, so it will be emptied.</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => dispatch(clearCart())}>Empty cart and switch</Button>
            <Button variant="secondary" autoFocus onClick={() => setTemple(templeId, { replace: true })}>
              Keep my cart
            </Button>
          </div>
        </section>
      )}

      {/* the key gives each temple its own list */}
      <ItemsList key={templeId} templeId={templeId} templeName={nameOf(templeId)} />
    </>
  )
}
