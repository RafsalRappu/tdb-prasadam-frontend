import { MAX_QUANTITY_PER_ITEM } from '../../api'
import { formatINR } from '../../lib/money'
import {
  cartCount,
  cartTotal,
  dismissRemovedNotice,
  lineTotal,
  removeItem,
  setQuantity,
} from './cartSlice'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { EmptyState } from '../../components/StateMessages'

const stepButton =
  'h-8 w-8 rounded-md border border-stone-400 bg-white text-lg leading-none hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800'

export function Cart() {
  const dispatch = useAppDispatch()
  const { lines, removedNames } = useAppSelector((state) => state.cart)

  return (
    <section aria-labelledby="cart-heading" className="space-y-3">
      <h2 id="cart-heading" className="text-lg font-semibold">
        Your cart{lines.length > 0 && ` (${cartCount(lines)})`}
      </h2>

      {removedNames.length > 0 && (
        <div role="status" className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950">
          <p>
            Removed from your cart because {removedNames.length === 1 ? 'it is' : 'they are'} no longer available:{' '}
            {removedNames.join(', ')}.
          </p>
          <button type="button" onClick={() => dispatch(dismissRemovedNotice())} className="mt-2 underline">
            Dismiss
          </button>
        </div>
      )}

      {lines.length === 0 ? (
        <EmptyState>Your cart is empty. Add prasadam from the list.</EmptyState>
      ) : (
        <>
          <ul className="divide-y divide-stone-200 rounded-lg border border-stone-300 bg-white">
            {lines.map((line) => (
              <li key={line.itemId} className="space-y-2 px-4 py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">{line.name}</span>
                  <span>{formatINR(lineTotal(line))}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm text-stone-700">{formatINR(line.unitPrice)} each</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className={stepButton}
                      aria-label={`Decrease quantity of ${line.name}`}
                      disabled={line.quantity <= 1}
                      onClick={() => dispatch(setQuantity({ itemId: line.itemId, quantity: line.quantity - 1 }))}
                    >
                      −
                    </button>
                    <span className="min-w-6 text-center">
                      <span className="sr-only">Quantity of {line.name}: </span>
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      className={stepButton}
                      aria-label={`Increase quantity of ${line.name}`}
                      disabled={line.quantity >= MAX_QUANTITY_PER_ITEM}
                      onClick={() => dispatch(setQuantity({ itemId: line.itemId, quantity: line.quantity + 1 }))}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => dispatch(removeItem(line.itemId))}
                      aria-label={`Remove ${line.name} from cart`}
                      className="ml-2 rounded-md px-2 py-1 text-sm text-red-800 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <p className="flex items-baseline justify-between text-lg font-semibold" aria-live="polite">
            <span>Total</span>
            <span data-testid="cart-total">{formatINR(cartTotal(lines))}</span>
          </p>
        </>
      )}
    </section>
  )
}
