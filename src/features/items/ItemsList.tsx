import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import type { Item } from '../../api'
import { useAppDispatch } from '../../app/hooks'
import { EmptyState, ErrorState, LoadingState } from '../../components/StateMessages'
import { Button } from '../../components/ui/Button'
import { Field, inputClass } from '../../components/ui/Field'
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
    <section aria-labelledby="items-heading" className="space-y-3">
      <h2 id="items-heading" className="text-lg font-semibold">
        Prasadam
      </h2>

      <Field id="item-search" label="Search items">
        {(control) => (
          <input
            {...control}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Aravana"
            autoComplete="off"
            className={inputClass(false)}
          />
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
  const prefetchCounters = usePrefetchCounters(templeId)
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
      <ul className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-300 bg-white">
        {visible.map((item) => (
          <ItemRow key={item.id} item={item} onAdd={onAdd} onPrefetch={prefetchCounters} />
        ))}
      </ul>
    </>
  )
}

interface ItemRowProps {
  item: Item
  onAdd: (item: Item) => void
  onPrefetch: () => void
}

const ItemRow = memo(function ItemRow({ item, onAdd, onPrefetch }: ItemRowProps) {
  return (
    <li className="flex items-center justify-between gap-3 px-4 py-3">
      <span className={`min-w-0 break-words ${item.active ? 'font-medium' : 'text-stone-600'}`}>{item.name}</span>
      {item.active ? (
        <span className="flex shrink-0 items-center gap-3">
          <span>{formatINR(item.price)}</span>
          <Button
            size="sm"
            onClick={() => onAdd(item)}
            onPointerEnter={onPrefetch}
            onFocus={onPrefetch}
            aria-label={`Add ${item.name} to cart`}
          >
            Add
          </Button>
        </span>
      ) : (
        <span className="shrink-0 rounded-full bg-stone-200 px-2.5 py-0.5 text-xs text-stone-800">Not available today</span>
      )}
    </li>
  )
})
