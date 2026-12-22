import { useEffect, useRef, useState } from 'react'
import type { Order } from '../../api'
import { EmptyState, ErrorState, LoadingState } from '../../components/StateMessages'
import { Button, buttonClass } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Field, inputClass } from '../../components/ui/Field'
import { Pagination } from '../../components/ui/Pagination'
import { useDebouncedValue } from '../../lib/useDebouncedValue'
import { useDocumentTitle } from '../../lib/useDocumentTitle'
import { viewStatus } from '../../lib/queryStatus'
import { useTemples } from '../temples/queries'
import { OrdersTable } from './OrdersTable'
import { hasActiveFilters, ORDER_STATUSES, ORDERS_PAGE_SIZE } from './ordersParams'
import type { OrderStatus } from '../../api'
import { useCancelOrder, useOrders } from './queries'
import { useOrdersFilters } from './useOrdersFilters'

const STATUS_LABEL = { PLACED: 'Placed', COLLECTED: 'Collected', CANCELLED: 'Cancelled' } as const

// The status filter is a row of buttons. "All" has no status.
function StatusTabs({ value, onChange }: { value: OrderStatus | undefined; onChange: (status: OrderStatus | undefined) => void }) {
  const options: { status: OrderStatus | undefined; label: string }[] = [
    { status: undefined, label: 'All' },
    ...ORDER_STATUSES.map((status) => ({ status, label: STATUS_LABEL[status] })),
  ]
  return (
    <div role="group" aria-label="Status" className="flex flex-wrap gap-2">
      {options.map(({ status, label }) => {
        const pressed = value === status
        return (
          <button
            key={label}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(status)}
            className={`${buttonClass({ variant: pressed ? 'dark' : 'ghost', size: 'sm' })} ${pressed ? '' : 'bg-brand-100'}`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

export function OrdersPage() {
  useDocumentTitle('Order list')
  const { filters, setFilters, setPage, clearFilters } = useOrdersFilters()
  const ordersQuery = useOrders(filters)
  const templesQuery = useTemples()
  const cancel = useCancelOrder()
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null)
  const [notice, setNotice] = useState('')

  const status = viewStatus(ordersQuery)
  const data = ordersQuery.data
  const temples = templesQuery.data ?? []
  const templeNames = new Map(temples.map((t) => [t.id, t.name]))

  // the server gives the closest real page when the page in the URL is too high, so the URL follows it
  // (not for the old page that is shown while the new one loads)
  const isPlaceholder = ordersQuery.isPlaceholderData
  useEffect(() => {
    if (data && !isPlaceholder && data.page !== filters.page) setPage(data.page, { replace: true })
  }, [data, isPlaceholder, filters.page, setPage])

  function closeDialog() {
    setOrderToCancel(null)
    cancel.reset()
  }

  function confirmCancel() {
    if (!orderToCancel) return
    const order = orderToCancel
    cancel.mutate(order.id, {
      onSuccess: () => {
        setNotice(`Order ${order.orderNumber} has been cancelled.`)
        closeDialog()
      },
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">Order list</h1>

        <section aria-label="Day and temple" className="grid gap-4 sm:grid-cols-2 lg:w-[34rem]">
        <Field id="filter-temple" label="Temple">
          {(control) => (
            <select
              {...control}
              value={filters.templeId ?? ''}
              onChange={(e) => setFilters({ templeId: e.target.value || undefined })}
              className={inputClass(false)}
            >
              <option value="">All temples</option>
              {temples.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field id="filter-date" label="Collection date">
          {(control) => (
            <input
              {...control}
              type="date"
              value={filters.collectionDate ?? ''}
              onChange={(e) => setFilters({ collectionDate: e.target.value || undefined })}
              className={inputClass(false)}
            />
          )}
        </Field>

        </section>
      </div>

      <section aria-label="Status and phone" className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <StatusTabs value={filters.status} onChange={(status) => setFilters({ status })} />
        <div className="lg:w-80">
          <PhoneSearch phone={filters.phone} onSearch={(phone) => setFilters({ phone })} />
        </div>
      </section>

      {hasActiveFilters(filters) && (
        <div>
          <Button variant="secondary" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      )}

      {notice && (
        <div role="status" className="flex items-center justify-between gap-3 rounded-xl bg-emerald-50 p-3 text-emerald-950 ring-1 ring-emerald-300">
          <p>{notice}</p>
          <Button variant="secondary" size="sm" onClick={() => setNotice('')}>
            Dismiss
          </Button>
        </div>
      )}

      <section aria-label="Order list" aria-busy={ordersQuery.isFetching} className="space-y-4">
        {status === 'loading' && <LoadingState label="Loading orders..." rows={6} />}
        {status === 'error' && (
          <ErrorState message="We could not load the orders. Please try again." onRetry={() => void ordersQuery.refetch()} />
        )}
        {status === 'success' && data && (
          <>
            {data.total === 0 ? (
              <EmptyState>
                No orders match these filters.{' '}
                {hasActiveFilters(filters) && (
                  <button type="button" onClick={clearFilters} className="font-medium text-brand-800 underline underline-offset-2">
                    Clear filters
                  </button>
                )}
              </EmptyState>
            ) : (
              <>
                <p className="text-sm text-stone-700" aria-live="polite">
                  Showing {(data.page - 1) * ORDERS_PAGE_SIZE + 1}-{(data.page - 1) * ORDERS_PAGE_SIZE + data.items.length} of{' '}
                  {data.total} {data.total === 1 ? 'order' : 'orders'}
                </p>
                <div className={ordersQuery.isPlaceholderData ? 'opacity-60 motion-safe:transition-opacity' : undefined}>
                  <OrdersTable orders={data.items} templeNames={templeNames} onCancel={setOrderToCancel} />
                </div>
                <Pagination
                  label="Orders pages"
                  page={data.page}
                  totalPages={data.totalPages}
                  onPageChange={(page) => setPage(page)}
                />
              </>
            )}
          </>
        )}
      </section>

      {orderToCancel && (
        <ConfirmDialog
          title={`Cancel order ${orderToCancel.orderNumber}?`}
          confirmLabel="Yes, cancel order"
          pendingLabel="Cancelling..."
          keepLabel="Keep order"
          pending={cancel.isPending}
          error={cancel.isError ? cancel.error.message : undefined}
          onConfirm={confirmCancel}
          onClose={closeDialog}
        >
          <p>
            {orderToCancel.devoteeName}&apos;s order for {orderToCancel.lines.length}{' '}
            {orderToCancel.lines.length === 1 ? 'item' : 'items'} will be marked as cancelled. This cannot be undone.
          </p>
        </ConfirmDialog>
      )}
    </div>
  )
}

interface PhoneSearchProps {
  phone: string | undefined
  onSearch: (phone: string | undefined) => void
}

// Typing is shown at once, but the list is only asked for once the typing has paused
function PhoneSearch({ phone, onSearch }: PhoneSearchProps) {
  const [text, setText] = useState(phone ?? '')
  const debounced = useDebouncedValue(text, 350)
  // the last value we put in the URL, to tell it apart from a change made somewhere else
  const sent = useRef(phone)
  const onSearchRef = useRef(onSearch)
  useEffect(() => {
    onSearchRef.current = onSearch
  })

  useEffect(() => {
    const next = debounced || undefined
    if (next !== sent.current) {
      sent.current = next
      onSearchRef.current(next)
    }
  }, [debounced])

  // the URL changed by itself (clear filters, back button): show what it says
  useEffect(() => {
    if (phone !== sent.current) {
      sent.current = phone
      setText(phone ?? '')
    }
  }, [phone])

  return (
    <Field id="filter-phone" label="Phone number">
      {(control) => (
        <input
          {...control}
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Search by phone"
          value={text}
          onChange={(e) => setText(e.target.value.replace(/\D/g, '').slice(0, 10))}
          className={inputClass(false)}
        />
      )}
    </Field>
  )
}
