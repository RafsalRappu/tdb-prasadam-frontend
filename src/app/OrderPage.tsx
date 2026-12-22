import { EmptyState } from '../components/StateMessages'
import { LinkButton } from '../components/ui/LinkButton'
import { useCartSync } from '../features/cart/useCartSync'
import { OrderForm } from '../features/order/OrderForm'
import { OrderSummary } from '../features/order/OrderSummary'
import { useAppSelector } from './hooks'

export function OrderPage() {
  useCartSync()
  const { templeId, lines } = useAppSelector((state) => state.cart)

  if (!templeId || lines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <h1 className="text-xl font-semibold tracking-tight">Your order</h1>
        <EmptyState>Your cart is empty, so there is nothing to order yet.</EmptyState>
        <LinkButton to="/">Browse prasadam</LinkButton>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-xl font-semibold tracking-tight">Your order</h1>
      <OrderSummary lines={lines} />
      {/* the form is per temple (counters), so it starts empty when the temple changes */}
      {/* the order is sent in the next step, nothing happens on submit yet */}
      <OrderForm key={templeId} templeId={templeId} onSubmit={() => {}} />
    </div>
  )
}
