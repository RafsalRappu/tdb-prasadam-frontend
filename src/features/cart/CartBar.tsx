import { Link } from 'react-router-dom'
import { useAppSelector } from '../../app/hooks'
import { buttonClass } from '../../components/ui/Button'
import { formatINR } from '../../lib/money'
import { useTemples } from '../temples/queries'
import { cartCount, cartTotal, lineTotal } from './cartSlice'

// The cart on the items page. A bar at the bottom on a phone, a panel with
// the lines beside the items on a big screen.
export function CartBar() {
  const { templeId, lines } = useAppSelector((state) => state.cart)
  const templeName = useTemples().data?.find((t) => t.id === templeId)?.name
  const count = cartCount(lines)
  const empty = lines.length === 0

  return (
    <aside
      aria-label="Your order"
      className={`fixed inset-x-0 bottom-0 z-10 bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.15)] lg:sticky lg:inset-x-auto lg:bottom-auto lg:top-6 lg:z-auto lg:block lg:self-start lg:rounded-xl lg:border-t-[6px] lg:border-gold-500 lg:bg-brand-100 lg:p-6 lg:shadow-none ${
        empty ? 'hidden' : ''
      }`}
    >
      <h2 className="hidden text-2xl font-extrabold tracking-tight text-brand-950 lg:block">Your order</h2>
      {templeName && <p className="mt-1 hidden text-sm text-stone-700 lg:block">{templeName}</p>}

      {empty ? (
        <p className="mt-4 text-stone-700">Your cart is empty. Add prasadam from the list.</p>
      ) : (
        <>
          <ul aria-label="Items in your order" className="mt-4 hidden divide-y divide-brand-300 lg:block">
            {lines.map((line) => (
              <li key={line.itemId} className="flex items-baseline justify-between gap-3 py-2">
                <span className="min-w-0 break-words">
                  {line.quantity} x {line.name}
                </span>
                <span className="shrink-0 font-semibold tabular-nums">{formatINR(lineTotal(line))}</span>
              </li>
            ))}
          </ul>

          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 lg:mt-3 lg:block lg:max-w-none">
            <p className="lg:flex lg:items-baseline lg:justify-between lg:border-t-2 lg:border-brand-900 lg:pt-3">
              <span className="lg:font-bold">
                {count} {count === 1 ? 'item' : 'items'}
                <span className="lg:hidden"> - </span>
              </span>
              <strong className="text-lg lg:text-3xl lg:font-extrabold">{formatINR(cartTotal(lines))}</strong>
            </p>
            <Link to="/cart" className={`${buttonClass()} lg:mt-4 lg:w-full lg:text-lg`}>
              View cart
            </Link>
          </div>
        </>
      )}
    </aside>
  )
}
