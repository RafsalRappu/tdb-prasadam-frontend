import { Link } from 'react-router-dom'
import { formatINR } from '../../lib/money'
import { cartCount, cartTotal, lineTotal, type CartLine } from '../cart/cartSlice'

// What is being ordered, shown above the form. It is changed in the cart.
export function OrderSummary({ lines }: { lines: CartLine[] }) {
  const count = cartCount(lines)

  return (
    <section aria-labelledby="summary-heading" className="rounded-xl border-t-[6px] border-gold-500 bg-brand-100 p-5 sm:p-6 lg:sticky lg:top-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="summary-heading" className="text-2xl font-extrabold tracking-tight text-brand-950">
          Order summary
        </h2>
        <Link
          to="/cart"
          className="-my-2 -mr-2 inline-flex min-h-11 items-center px-2 font-semibold text-brand-800 underline underline-offset-2"
        >
          Change<span className="sr-only"> items in cart</span>
        </Link>
      </div>

      <ul className="mt-3 divide-y divide-brand-300">
        {lines.map((line) => (
          <li key={line.itemId} className="flex items-baseline justify-between gap-3 py-2">
            <span className="min-w-0 break-words">
              {line.quantity} x {line.name}
            </span>
            <span className="shrink-0 font-semibold tabular-nums">{formatINR(lineTotal(line))}</span>
          </li>
        ))}
      </ul>

      <p className="mt-2 flex items-baseline justify-between border-t-2 border-brand-900 pt-3 font-bold">
        <span>
          Total ({count} {count === 1 ? 'item' : 'items'})
        </span>
        <span data-testid="order-total" className="text-3xl font-extrabold text-brand-950">
          {formatINR(cartTotal(lines))}
        </span>
      </p>
    </section>
  )
}
