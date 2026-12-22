import { memo, useCallback, useMemo, useState } from 'react'
import { MAX_QUANTITY_PER_ITEM, type Item } from '../../api'
import { useAppDispatch, useAppSelector, useAppStore } from '../../app/hooks'
import { Button } from '../../components/ui/Button'
import { PlusIcon } from '../../components/ui/icons'
import { formatINR } from '../../lib/money'
import { addItem } from '../cart/cartSlice'
import { usePrefetchCounters } from '../order/queries'

interface ItemsTableProps {
  items: Item[]
  templeId: string
  templeName: string
}

export function ItemsTable({ items, templeId, templeName }: ItemsTableProps) {
  const dispatch = useAppDispatch()
  const store = useAppStore()
  const cartLines = useAppSelector((state) => state.cart.lines)
  // Said to screen readers after "Add", because nothing else on the page tells them it worked
  const [announcement, setAnnouncement] = useState('')
  const prefetchCounters = usePrefetchCounters(templeId)
  const quantityInCart = useMemo(() => new Map(cartLines.map((l) => [l.itemId, l.quantity])), [cartLines])
  const onAdd = useCallback(
    (item: Item) => {
      prefetchCounters()
      const before = store.getState().cart.lines.find((line) => line.itemId === item.id)?.quantity ?? 0
      dispatch(addItem(item))
      setAnnouncement(
        before >= MAX_QUANTITY_PER_ITEM
          ? `${item.name}: you can order at most ${MAX_QUANTITY_PER_ITEM}.`
          : `${item.name} added to the cart. ${before + 1} in the cart.`,
      )
    },
    [dispatch, store, prefetchCounters],
  )

  return (
    <>
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200">
        <table className="w-full text-left">
          <caption className="sr-only">Prasadam of {templeName}</caption>
          <thead className="bg-brand-100 text-sm text-brand-900">
            <tr>
              <th scope="col" className="px-3 py-2.5 font-semibold sm:px-4">
                Item
              </th>
              <th scope="col" className="px-2 py-2.5 text-right font-semibold sm:px-4">
                Price
              </th>
              <th scope="col" className="py-2.5 pl-2 pr-3 sm:px-4">
                <span className="sr-only">Add to cart</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {items.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                inCart={quantityInCart.get(item.id) ?? 0}
                onAdd={onAdd}
                onPrefetch={prefetchCounters}
              />
            ))}
          </tbody>
        </table>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </>
  )
}

interface ItemRowProps {
  item: Item
  inCart: number
  onAdd: (item: Item) => void
  onPrefetch: () => void
}

const ItemRow = memo(function ItemRow({ item, inCart, onAdd, onPrefetch }: ItemRowProps) {
  return (
    <tr>
      <th scope="row" className="px-3 py-3 text-left font-normal sm:px-4">
        <div className="flex items-center gap-3">
          {/* there is no room for the letter on a phone */}
          <span
            aria-hidden="true"
            className={`hidden size-10 shrink-0 place-items-center rounded-full text-lg font-semibold sm:grid ${
              item.active ? 'bg-brand-100 text-brand-800' : 'bg-stone-200 text-stone-600'
            }`}
          >
            {item.name.charAt(0)}
          </span>
          <div className="min-w-0">
            <p className={`break-words ${item.active ? 'font-semibold' : 'font-medium text-stone-600'}`}>{item.name}</p>
            {inCart > 0 && (
              <span className="mt-0.5 inline-block rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-800">
                {inCart} in cart
              </span>
            )}
          </div>
        </div>
      </th>

      {item.active ? (
        <>
          <td className="px-2 py-3 text-right font-medium tabular-nums sm:px-4">{formatINR(item.price)}</td>
          <td className="py-3 pl-2 pr-3 text-right sm:px-4">
            <Button
              size="sm"
              onClick={() => onAdd(item)}
              onPointerEnter={onPrefetch}
              onFocus={onPrefetch}
              aria-label={`Add ${item.name} to cart`}
            >
              <PlusIcon />
              Add
            </Button>
          </td>
        </>
      ) : (
        <td colSpan={2} className="py-3 pl-2 pr-3 text-right sm:px-4">
          <span className="inline-block rounded-full bg-stone-200 px-2.5 py-0.5 text-xs text-stone-800">
            Not available today
          </span>
        </td>
      )}
    </tr>
  )
})
