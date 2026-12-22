import { useEffect, useRef } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import type { Order } from '../api'
import { LinkButton } from '../components/ui/LinkButton'
import { formatDate } from '../lib/date'
import { formatINR } from '../lib/money'

// The order comes with the page change (it is kept by the browser, so a refresh shows it again).
// The address can be typed or edited by anyone, so what is in it is checked before it is shown.
function isOrder(value: unknown): value is Order {
  if (typeof value !== 'object' || value === null) return false
  const order = value as Record<string, unknown>
  return (
    typeof order.orderNumber === 'string' &&
    typeof order.devoteeName === 'string' &&
    typeof order.counterName === 'string' &&
    typeof order.collectionDate === 'string' &&
    typeof order.total === 'number' &&
    Array.isArray(order.lines) &&
    order.lines.every(
      (line) =>
        typeof line?.name === 'string' && typeof line.unitPrice === 'number' && typeof line.quantity === 'number',
    )
  )
}

export function OrderConfirmedPage() {
  const { state } = useLocation()
  const order: Order | undefined = isOrder(state?.order) ? state.order : undefined
  const heading = useRef<HTMLHeadingElement>(null)

  // moves a screen reader and the keyboard to the news, because the page has just changed
  useEffect(() => heading.current?.focus(), [order])

  // opened by hand, without placing an order
  if (!order) return <Navigate to="/" replace />

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <section
        aria-labelledby="confirmed-heading"
        className="space-y-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-brand-300 sm:p-6"
      >
        <div>
          <h1
            id="confirmed-heading"
            ref={heading}
            tabIndex={-1}
            className="text-2xl font-bold tracking-tight text-brand-900 outline-none"
          >
            Your order is placed
          </h1>
          <p className="mt-1 text-stone-700">
            Thank you, {order.devoteeName}. Show your order number at the counter when you collect your prasadam.
          </p>
        </div>

        <dl className="grid gap-3 rounded-xl bg-brand-100 p-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <dt className="text-sm font-medium text-brand-900">Order number</dt>
            <dd data-testid="order-number" className="text-3xl font-bold tracking-tight text-brand-900">
              {order.orderNumber}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-brand-900">Collection counter</dt>
            <dd className="font-semibold">{order.counterName}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-brand-900">Collection date</dt>
            <dd className="font-semibold">{formatDate(order.collectionDate)}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm font-medium text-brand-900">Total</dt>
            <dd data-testid="order-total" className="text-xl font-bold">
              {formatINR(order.total)}
            </dd>
          </div>
        </dl>

        <ul aria-label="Items ordered" className="divide-y divide-stone-200">
          {order.lines.map((line) => (
            <li key={line.itemId} className="flex items-baseline justify-between gap-3 py-2">
              <span className="min-w-0 break-words">
                {line.quantity} × {line.name}
              </span>
              <span className="shrink-0 font-medium">{formatINR(line.unitPrice * line.quantity)}</span>
            </li>
          ))}
        </ul>
      </section>

      <LinkButton to="/">Order more prasadam</LinkButton>
    </div>
  )
}
