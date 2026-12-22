import { memo, useCallback, useMemo, useState } from 'react'
import { MAX_QUANTITY_PER_ITEM, type Item } from '../../api'
import { useAppDispatch, useAppSelector, useAppStore } from '../../app/hooks'
import { Button } from '../../components/ui/Button'
import { PlusIcon } from '../../components/ui/icons'
import { formatINR } from '../../lib/money'
import { addItem } from '../cart/cartSlice'
import { usePrefetchCounters } from '../order/queries'
import { PrasadamArt } from './PrasadamArt'

interface ItemsGridProps {
  items: Item[]
  templeId: string
  templeName: string
}

export function ItemsGrid({ items, templeId, templeName }: ItemsGridProps) {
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
      {/* two cards in a row on a phone, three where there is room */}
      <ul
        role="list"
        aria-label={`Prasadam of ${templeName}`}
        className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-6"
      >
        {items.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            inCart={quantityInCart.get(item.id) ?? 0}
            onAdd={onAdd}
            onPrefetch={prefetchCounters}
          />
        ))}
      </ul>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </>
  )
}

interface ItemCardProps {
  item: Item
  inCart: number
  onAdd: (item: Item) => void
  onPrefetch: () => void
}

const ItemCard = memo(function ItemCard({ item, inCart, onAdd, onPrefetch }: ItemCardProps) {
  return (
    <li className="flex min-w-0 flex-col">
      <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-brand-100">
        <PrasadamArt name={item.name} dimmed={!item.active} />
        {inCart > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-brand-900 px-2.5 py-0.5 text-xs font-semibold text-white">
            {inCart} in cart
          </span>
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-2">
        <h3 className={`min-w-0 break-words text-lg font-bold leading-snug ${item.active ? 'text-brand-950' : 'text-stone-600'}`}>
          {item.name}
        </h3>
        {item.active && <p className="text-lg font-bold tabular-nums text-brand-950">{formatINR(item.price)}</p>}
      </div>

      {/* at the bottom, so the buttons of a row line up */}
      <div className="mt-auto pt-2.5">
        {item.active ? (
          <Button
            variant="dark"
            size="sm"
            className="w-full"
            onClick={() => onAdd(item)}
            onPointerEnter={onPrefetch}
            onFocus={onPrefetch}
            aria-label={`Add ${item.name} to cart`}
          >
            <PlusIcon />
            Add
          </Button>
        ) : (
          <span className="inline-block rounded-full bg-stone-200 px-2.5 py-1 text-xs font-medium text-stone-800">
            Not available today
          </span>
        )}
      </div>
    </li>
  )
})
