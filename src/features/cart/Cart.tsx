import { memo } from 'react'
import { MAX_QUANTITY_PER_ITEM } from '../../api'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { EmptyState } from '../../components/StateMessages'
import { Button } from '../../components/ui/Button'
import { CartIcon } from '../../components/ui/icons'
import { formatINR } from '../../lib/money'
import { cartCount, cartTotal, dismissRemovedNotice, lineTotal, removeItem, setQuantity, type CartLine } from './cartSlice'

export function Cart() {
  const dispatch = useAppDispatch()
  const { lines, removedNames } = useAppSelector((state) => state.cart)

  return (
    <section id="cart" aria-labelledby="cart-heading" className="scroll-mt-4 space-y-3">
      <h2 id="cart-heading" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
        <CartIcon className="size-6 text-amber-800" />
        <span>Your cart{lines.length > 0 && ` (${cartCount(lines)})`}</span>
      </h2>

      {removedNames.length > 0 && (
        <div role="status" className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-950 ring-1 ring-amber-400">
          <p>
            Removed from your cart because {removedNames.length === 1 ? 'it is' : 'they are'} no longer available:{' '}
            {removedNames.join(', ')}.
          </p>
          <Button variant="secondary" size="sm" className="mt-2" onClick={() => dispatch(dismissRemovedNotice())}>
            Dismiss
          </Button>
        </div>
      )}

      {lines.length === 0 ? (
        <EmptyState>Your cart is empty. Add prasadam from the list.</EmptyState>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200">
          <ul className="divide-y divide-stone-200">
            {lines.map((line) => (
              <CartLineRow key={line.itemId} line={line} />
            ))}
          </ul>
          <p
            className="flex items-baseline justify-between bg-amber-50 px-4 py-3.5 text-lg font-semibold"
            aria-live="polite"
          >
            <span>Total</span>
            <span data-testid="cart-total" className="text-xl text-amber-950">
              {formatINR(cartTotal(lines))}
            </span>
          </p>
        </div>
      )}
    </section>
  )
}

const CartLineRow = memo(function CartLineRow({ line }: { line: CartLine }) {
  const dispatch = useAppDispatch()
  const change = (quantity: number) => dispatch(setQuantity({ itemId: line.itemId, quantity }))

  return (
    <li className="space-y-2 px-4 py-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 break-words font-semibold">{line.name}</span>
        <span className="shrink-0 font-medium">{formatINR(lineTotal(line))}</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm text-stone-700">{formatINR(line.unitPrice)} each</span>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-full bg-white ring-1 ring-stone-400">
            <Button
              variant="ghost"
              size="sm"
              pill
              className="px-0"
              aria-label={`Decrease quantity of ${line.name}`}
              disabled={line.quantity <= 1}
              onClick={() => change(line.quantity - 1)}
            >
              −
            </Button>
            <span className="min-w-7 text-center font-medium">
              <span className="sr-only">Quantity of {line.name}: </span>
              {line.quantity}
            </span>
            <Button
              variant="ghost"
              size="sm"
              pill
              className="px-0"
              aria-label={`Increase quantity of ${line.name}`}
              disabled={line.quantity >= MAX_QUANTITY_PER_ITEM}
              onClick={() => change(line.quantity + 1)}
            >
              +
            </Button>
          </div>
          <Button variant="link" size="sm" aria-label={`Remove ${line.name} from cart`} onClick={() => dispatch(removeItem(line.itemId))}>
            Remove
          </Button>
        </div>
      </div>
    </li>
  )
})
