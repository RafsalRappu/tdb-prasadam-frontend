import { useAppSelector } from '../../app/hooks'
import { formatINR } from '../../lib/money'
import { cartCount, cartTotal } from './cartSlice'

// Small bar at the bottom on phones, because the cart is far below the item list there
export function CartBar() {
  const lines = useAppSelector((state) => state.cart.lines)
  if (lines.length === 0) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-10 border-t border-stone-300 bg-white px-4 py-3 shadow-[0_-2px_8px_rgba(0,0,0,0.08)] lg:hidden">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
        <p>
          {cartCount(lines)} {cartCount(lines) === 1 ? 'item' : 'items'} · <strong>{formatINR(cartTotal(lines))}</strong>
        </p>
        <a
          href="#cart"
          className="inline-flex min-h-11 items-center rounded-lg bg-amber-800 px-4 font-medium text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
        >
          View cart
        </a>
      </div>
    </div>
  )
}
