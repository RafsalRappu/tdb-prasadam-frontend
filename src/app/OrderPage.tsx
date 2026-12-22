import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '../api'
import { EmptyState, LoadingState } from '../components/StateMessages'
import { LinkButton } from '../components/ui/LinkButton'
import { useCartSync } from '../features/cart/useCartSync'
import { OrderForm } from '../features/order/OrderForm'
import type { OrderFormValues } from '../features/order/orderSchema'
import { OrderSummary } from '../features/order/OrderSummary'
import { usePlaceOrder } from '../features/order/queries'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useAppSelector } from './hooks'

const NETWORK_FAILURE = 'We could not place your order. Your cart and details are still here, so please try again.'

export function OrderPage() {
  useDocumentTitle('Your order')
  useCartSync()
  const navigate = useNavigate()
  const { templeId, lines } = useAppSelector((state) => state.cart)
  const placeOrder = usePlaceOrder()
  // Two quick taps can both get past the form check before the first one is marked as pending.
  const sending = useRef(false)

  // The order is placed and the cart is already empty. Do not flash "your cart is empty" before the confirmation opens.
  if (placeOrder.isSuccess) return <LoadingState label="Your order is placed. Opening the confirmation…" rows={2} />

  if (!templeId || lines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <h1 className="text-xl font-semibold tracking-tight">Your order</h1>
        <EmptyState>Your cart is empty, so there is nothing to order yet.</EmptyState>
        <LinkButton to="/">Browse prasadam</LinkButton>
      </div>
    )
  }

  function submit(values: OrderFormValues) {
    if (sending.current || !templeId) return
    sending.current = true
    placeOrder.mutate(
      { templeId, ...values, lines: lines.map(({ itemId, quantity }) => ({ itemId, quantity })) },
      {
        // replace: going back from the confirmation must not open the order form again
        onSuccess: (order) => void navigate('/order/confirmed', { replace: true, state: { order } }),
        onSettled: () => {
          sending.current = false
        },
      },
    )
  }

  // A failed call is worth another try. A refusal from the server (for example an item that is not
  // available any more) says what is wrong, so its message is shown.
  const error = placeOrder.isError
    ? placeOrder.error instanceof ApiError && placeOrder.error.code !== 'NETWORK'
      ? placeOrder.error.message
      : NETWORK_FAILURE
    : undefined

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-xl font-semibold tracking-tight">Your order</h1>
      <OrderSummary lines={lines} />
      {/* the form is per temple (counters), so it starts empty when the temple changes */}
      <OrderForm key={templeId} templeId={templeId} onSubmit={submit} pending={placeOrder.isPending} error={error} />
    </div>
  )
}
