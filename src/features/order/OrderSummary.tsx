import { Link } from 'react-router-dom'
import { formatINR } from '../../lib/money'
import { cartCount, cartTotal, lineTotal, type CartLine } from '../cart/cartSlice'

// What is being ordered, shown above the form. It is changed in the cart.
export function OrderSummary({ lines }: { lines: CartLine[] }) {
  const count = cartCount(lines)

  return (
    <section aria-labelledby="summary-heading" className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200 sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="summary-heading" className="text-xl font-semibold tracking-tight">
          Order summary
        </h2>
        <Link
          to="/cart"
          className="-my-2 -mr-2 inline-flex min-h-11 items-center px-2 font-medium text-brand-800 underline underline-offset-2"
        >
          Change<span className="sr-only"> items in cart</span>
        </Link>
      </div>

      <ul className="mt-3 divide-y divide-stone-200">
        {lines.map((line) => (
          <li key={line.itemId} className="flex items-baseline justify-between gap-3 py-2">
            <span className="min-w-0 break-words">
              {line.quantity} × {line.name}
            </span>
            <span className="shrink-0 font-medium">{formatINR(lineTotal(line))}</span>
          </li>
        ))}
      </ul>

      <p className="mt-2 flex items-baseline justify-between rounded-xl bg-brand-100 px-3 py-2.5 font-semibold">
        <span>
          Total ({count} {count === 1 ? 'item' : 'items'})
        </span>
        <span data-testid="order-total" className="text-lg text-brand-900">
          {formatINR(cartTotal(lines))}
        </span>
      </p>
    </section>
  )
}
