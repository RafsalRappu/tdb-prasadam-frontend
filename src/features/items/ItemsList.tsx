import { useEffect } from 'react'
import { EmptyState, ErrorState, LoadingState } from '../../components/StateMessages'
import { Pagination } from '../../components/ui/Pagination'
import { viewStatus } from '../../lib/queryStatus'
import { ItemSearch } from './ItemSearch'
import { ItemsTable } from './ItemsTable'
import { useItems } from './queries'
import { useItemsParams } from './useItemsParams'

interface ItemsListProps {
  templeId: string
  templeName: string
}

export function ItemsList({ templeId, templeName }: ItemsListProps) {
  const { search, page, setSearch, setPage } = useItemsParams()
  const itemsQuery = useItems(templeId, search, page)
  const status = viewStatus(itemsQuery)
  const data = itemsQuery.data

  // the server gives the closest real page when the page in the URL is too high, so the URL follows it
  // (not for the old page that is shown while the new one loads)
  const isPlaceholder = itemsQuery.isPlaceholderData
  useEffect(() => {
    if (data && !isPlaceholder && data.page !== page) setPage(data.page, { replace: true })
  }, [data, isPlaceholder, page, setPage])

  return (
    <section aria-labelledby="items-heading" aria-busy={itemsQuery.isFetching} className="space-y-4">
      <h1 id="items-heading" className="text-xl font-semibold tracking-tight">
        Prasadam
      </h1>

      <ItemSearch value={search} onSearch={setSearch} />

      {status === 'loading' && <LoadingState label="Loading prasadam items…" rows={5} />}
      {status === 'error' && (
        <ErrorState
          message="We could not load the prasadam items. Please try again."
          onRetry={() => void itemsQuery.refetch()}
        />
      )}
      {status === 'success' && data && (
        <>
          {data.total === 0 ? (
            <EmptyState>{search ? `No items match “${search}”.` : 'This temple has no prasadam items yet.'}</EmptyState>
          ) : (
            <>
              <p className="text-sm text-stone-700" aria-live="polite">
                Showing {(data.page - 1) * data.pageSize + 1}–{(data.page - 1) * data.pageSize + data.items.length} of{' '}
                {data.total} {data.total === 1 ? 'item' : 'items'}
              </p>
              <div className={isPlaceholder ? 'opacity-60 motion-safe:transition-opacity' : undefined}>
                <ItemsTable items={data.items} templeId={templeId} templeName={templeName} />
              </div>
              <Pagination
                label="Prasadam pages"
                page={data.page}
                totalPages={data.totalPages}
                onPageChange={(next) => setPage(next)}
              />
            </>
          )}
        </>
      )}
    </section>
  )
}
