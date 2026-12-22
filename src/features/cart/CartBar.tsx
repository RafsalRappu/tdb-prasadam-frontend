import { Link } from 'react-router-dom'
import { useAppSelector } from '../../app/hooks'
import { formatINR } from '../../lib/money'
import { cartCount, cartTotal } from './cartSlice'

// Bar at the bottom of the items page, so the cart is always one tap away
export function CartBar() {
  const lines = useAppSelector((state) => state.cart.lines)
  if (lines.length === 0) return null

  const count = cartCount(lines)

  return (
    <div className="fixed inset-x-0 bottom-0 z-10 rounded-t-2xl bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.12)] backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <p>
          {count} {count === 1 ? 'item' : 'items'} · <strong className="text-lg">{formatINR(cartTotal(lines))}</strong>
        </p>
        <Link
          to="/cart"
          className="inline-flex min-h-11 items-center rounded-xl bg-brand-700 px-5 font-medium text-white shadow-sm hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
        >
          View cart
        </Link>
      </div>
    </div>
  )
}
