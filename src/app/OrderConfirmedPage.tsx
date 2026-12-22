import { Navigate, useLocation } from 'react-router-dom'
import type { Order } from '../api'
import { LinkButton } from '../components/ui/LinkButton'
import { formatDate } from '../lib/date'
import { formatINR } from '../lib/money'
import { useDocumentTitle } from '../lib/useDocumentTitle'

// The order comes with the page change, so a refresh shows it again.
// The address can be edited by anyone, so it is checked before it is shown.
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
  useDocumentTitle('Your order is placed')

  // opened by hand, without placing an order
  if (!order) return <Navigate to="/" replace />

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section
        aria-labelledby="confirmed-heading"
        className="space-y-5 rounded-xl border-t-[6px] border-gold-500 bg-brand-100 p-5 sm:p-8"
      >
        <div>
          <h1 id="confirmed-heading" className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
            Your order is placed
          </h1>
          <p className="mt-1 text-stone-700">
            Thank you, {order.devoteeName}. Show your order number at the counter when you collect your prasadam.
          </p>
        </div>

        <dl className="grid gap-4 rounded-lg bg-white p-4 sm:grid-cols-2 sm:p-5">
          <div className="sm:col-span-2">
            <dt className="text-sm font-medium text-brand-900">Order number</dt>
            <dd data-testid="order-number" className="text-4xl font-extrabold tracking-tight text-brand-950">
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
            <dd data-testid="order-total" className="text-2xl font-extrabold">
              {formatINR(order.total)}
            </dd>
          </div>
        </dl>

        <ul aria-label="Items ordered" className="divide-y divide-brand-300">
          {order.lines.map((line) => (
            <li key={line.itemId} className="flex items-baseline justify-between gap-3 py-2">
              <span className="min-w-0 break-words">
                {line.quantity} x {line.name}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">{formatINR(line.unitPrice * line.quantity)}</span>
            </li>
          ))}
        </ul>
      </section>

      <LinkButton to="/" variant="dark">
        Order more prasadam
      </LinkButton>
    </div>
  )
}
