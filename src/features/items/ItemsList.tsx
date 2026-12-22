import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import type { Item } from '../../api'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { EmptyState, ErrorState, LoadingState } from '../../components/StateMessages'
import { Button } from '../../components/ui/Button'
import { Field, inputClass } from '../../components/ui/Field'
import { PlusIcon, SearchIcon } from '../../components/ui/icons'
import { formatINR } from '../../lib/money'
import { viewStatus } from '../../lib/queryStatus'
import { matchesQuery } from '../../lib/search'
import { addItem, syncWithCatalog } from '../cart/cartSlice'
import { usePrefetchCounters } from '../order/queries'
import { useItems } from './queries'

interface ItemsListProps {
  templeId: string
}

export function ItemsList({ templeId }: ItemsListProps) {
  const itemsQuery = useItems(templeId)
  const dispatch = useAppDispatch()
  const [query, setQuery] = useState('')
  const status = viewStatus(itemsQuery)
  const items = itemsQuery.data

  // keeps the cart in line with what is on sale now (new prices, items turned off)
  useEffect(() => {
    if (items) dispatch(syncWithCatalog({ templeId, items }))
  }, [dispatch, templeId, items])

  return (
    <section aria-labelledby="items-heading" className="space-y-4">
      <h2 id="items-heading" className="text-xl font-semibold tracking-tight">
        Prasadam
      </h2>

      <Field id="item-search" label="Search items">
        {(control) => (
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-stone-500" />
            <input
              {...control}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Aravana"
              autoComplete="off"
              className={`${inputClass(false)} pl-11`}
            />
          </div>
        )}
      </Field>

      {status === 'loading' && <LoadingState label="Loading prasadam items…" />}
      {status === 'error' && (
        <ErrorState
          message="We could not load the prasadam items. Please try again."
          onRetry={() => void itemsQuery.refetch()}
        />
      )}
      {status === 'success' && items && <ItemRows items={items} query={query} templeId={templeId} />}
    </section>
  )
}

interface ItemRowsProps {
  items: Item[]
  query: string
  templeId: string
}

function ItemRows({ items, query, templeId }: ItemRowsProps) {
  const dispatch = useAppDispatch()
  const cartLines = useAppSelector((state) => state.cart.lines)
  const prefetchCounters = usePrefetchCounters(templeId)
  const quantityInCart = useMemo(() => new Map(cartLines.map((l) => [l.itemId, l.quantity])), [cartLines])
  const onAdd = useCallback(
    (item: Item) => {
      prefetchCounters()
      dispatch(addItem(item))
    },
    [dispatch, prefetchCounters],
  )

  const visible = useMemo(
    () =>
      items
        .filter((item) => matchesQuery(item.name, query))
        // items that can be ordered first, the others at the end
        .sort((a, b) => Number(b.active) - Number(a.active)),
    [items, query],
  )

  if (items.length === 0) return <EmptyState>This temple has no prasadam items yet.</EmptyState>
  if (visible.length === 0) return <EmptyState>No items match “{query.trim()}”.</EmptyState>

  return (
    <>
      <p className="sr-only" aria-live="polite">
        {visible.length} {visible.length === 1 ? 'item' : 'items'} shown
      </p>
      <ul className="space-y-2.5">
        {visible.map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            inCart={quantityInCart.get(item.id) ?? 0}
            onAdd={onAdd}
            onPrefetch={prefetchCounters}
          />
        ))}
      </ul>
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
    <li className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-stone-200">
      <span
        aria-hidden="true"
        className={`grid size-11 shrink-0 place-items-center rounded-full text-lg font-semibold ${
          item.active ? 'bg-amber-100 text-amber-900' : 'bg-stone-200 text-stone-600'
        }`}
      >
        {item.name.charAt(0)}
      </span>

      <div className="min-w-0 flex-1">
        <p className={`break-words ${item.active ? 'font-semibold' : 'font-medium text-stone-600'}`}>{item.name}</p>
        {item.active ? (
          <p className="flex flex-wrap items-center gap-x-2 text-sm text-stone-700">
            <span>{formatINR(item.price)}</span>
            {inCart > 0 && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
                {inCart} in cart
              </span>
            )}
          </p>
        ) : (
          <p className="mt-0.5">
            <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-xs text-stone-800">Not available today</span>
          </p>
        )}
      </div>

      {item.active && (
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
      )}
    </li>
  )
})
