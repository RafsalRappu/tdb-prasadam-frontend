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
  // two quick taps can both pass the form check before the first is marked pending
  const sending = useRef(false)

  // the order is placed and the cart is empty: do not flash "your cart is empty"
  if (placeOrder.isSuccess) return <LoadingState label="Your order is placed. Opening the confirmation..." rows={2} />

  if (!templeId || lines.length === 0) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <h1 className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">Your order</h1>
        <EmptyState>Your cart is empty, so there is nothing to order yet.</EmptyState>
        <LinkButton to="/" variant="dark">
          Browse prasadam
        </LinkButton>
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

  // A failed call can be tried again. A refusal from the server
  // says what is wrong, so its message is shown.
  const error = placeOrder.isError
    ? placeOrder.error instanceof ApiError && placeOrder.error.code !== 'NETWORK'
      ? placeOrder.error.message
      : NETWORK_FAILURE
    : undefined

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">Your order</h1>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-10">
        {/* above the form on a phone, beside it on a big screen */}
        <div className="lg:order-2">
          <OrderSummary lines={lines} />
        </div>
        {/* the form starts empty when the temple changes (other counters) */}
        <div className="lg:order-1">
          <OrderForm key={templeId} templeId={templeId} onSubmit={submit} pending={placeOrder.isPending} error={error} />
        </div>
      </div>
    </div>
  )
}
