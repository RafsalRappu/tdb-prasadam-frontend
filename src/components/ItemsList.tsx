import { useCallback, useMemo, useState } from 'react'
import { getItems, type Item } from '../api'
import { useAsync } from '../hooks/useAsync'
import { formatINR } from '../lib/money'
import { matchesQuery } from '../lib/search'
import { EmptyState, ErrorState, LoadingState } from './StateMessages'

interface ItemsListProps {
  templeId: string
}

export function ItemsList({ templeId }: ItemsListProps) {
  const load = useCallback(() => getItems(templeId), [templeId])
  const { state, retry } = useAsync(load)
  const [query, setQuery] = useState('')

  return (
    <section aria-labelledby="items-heading" className="space-y-3">
      <h2 id="items-heading" className="text-lg font-semibold">
        Prasadam
      </h2>

      <div>
        <label htmlFor="item-search" className="block text-sm font-medium text-stone-800">
          Search items
        </label>
        <input
          id="item-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. Aravana"
          autoComplete="off"
          className="mt-1 block w-full rounded-md border border-stone-400 px-3 py-2"
        />
      </div>

      {state.status === 'loading' && <LoadingState label="Loading prasadam items…" />}
      {state.status === 'error' && (
        <ErrorState message="We could not load the prasadam items. Please try again." onRetry={retry} />
      )}
      {state.status === 'success' && <ItemRows items={state.data} query={query} />}
    </section>
  )
}

function ItemRows({ items, query }: { items: Item[]; query: string }) {
  const visible = useMemo(
    () =>
      items
        .filter((item) => matchesQuery(item.name, query))
        // Orderable items first, unavailable ones at the end.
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
      <ul className="divide-y divide-stone-200 rounded-lg border border-stone-300 bg-white">
        {visible.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className={item.active ? 'font-medium' : 'text-stone-600'}>{item.name}</span>
            {item.active ? (
              <span>{formatINR(item.price)}</span>
            ) : (
              <span className="rounded-full bg-stone-200 px-2 py-0.5 text-xs text-stone-800">Not available today</span>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
