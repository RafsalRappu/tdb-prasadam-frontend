import type { Order, OrderStatus } from '../../api'
import { Button } from '../../components/ui/Button'
import { formatDate } from '../../lib/date'
import { formatINR } from '../../lib/money'

const STATUS_STYLE: Record<OrderStatus, { label: string; className: string }> = {
  PLACED: { label: 'Placed', className: 'bg-amber-100 text-amber-950' },
  COLLECTED: { label: 'Collected', className: 'bg-emerald-100 text-emerald-900' },
  CANCELLED: { label: 'Cancelled', className: 'bg-red-100 text-red-900' },
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, className } = STATUS_STYLE[status]
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}>{label}</span>
}

const formatPhone = (phone: string) => `${phone.slice(0, 5)} ${phone.slice(5)}`

const headerCell = 'px-4 py-3 text-xs font-semibold uppercase tracking-wide text-brand-900'

// On a phone every order is a small card (a two column grid). Most values take the whole row
// and show their column name in front of them. The order number and the status share the top row:
// they are moved there with `order-`, while the cells stay in the same order as the column headers.
const base = 'flex gap-4 py-1.5 md:table-cell md:px-4 md:py-3 md:align-top'
const labelled = `${base} col-span-2 items-start justify-between before:shrink-0 before:text-xs before:font-semibold before:uppercase before:text-stone-600 before:content-[attr(data-label)] md:before:hidden`
const unlabelled = `${base} before:hidden`

interface OrdersTableProps {
  orders: Order[]
  templeNames: Map<string, string>
  onCancel: (order: Order) => void
}

export function OrdersTable({ orders, templeNames, onCancel }: OrdersTableProps) {
  return (
    <div className="md:overflow-hidden md:rounded-2xl md:bg-white md:shadow-sm md:ring-1 md:ring-stone-200">
      <table role="table" className="block w-full text-left md:table">
        <caption className="sr-only">Orders, newest first</caption>
        <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group md:bg-brand-100">
          <tr role="row" className="md:table-row">
            <th role="columnheader" scope="col" className={headerCell}>Order</th>
            <th role="columnheader" scope="col" className={headerCell}>Collection</th>
            <th role="columnheader" scope="col" className={headerCell}>Devotee</th>
            <th role="columnheader" scope="col" className={headerCell}>Items</th>
            <th role="columnheader" scope="col" className={headerCell}>Total</th>
            <th role="columnheader" scope="col" className={headerCell}>Status</th>
            <th role="columnheader" scope="col" className={headerCell}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="block md:table-row-group md:divide-y md:divide-stone-200">
          {orders.map((order) => (
            <tr
              key={order.id}
              role="row"
              className="mb-3 grid grid-cols-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-stone-200 md:mb-0 md:table-row md:rounded-none md:p-0 md:shadow-none md:ring-0"
            >
              <td role="cell" data-label="Order" className={`${unlabelled} order-1 col-span-1 items-center text-base font-semibold md:whitespace-nowrap md:text-inherit`}>
                {order.orderNumber}
              </td>
              <td role="cell" data-label="Collection" className={`${labelled} order-3`}>
                <div className="text-right md:text-left">
                  <time dateTime={order.collectionDate}>{formatDate(order.collectionDate)}</time>
                  <p className="text-sm text-stone-700">
                    {order.counterName}, {templeNames.get(order.templeId) ?? order.templeId}
                  </p>
                </div>
              </td>
              <td role="cell" data-label="Devotee" className={`${labelled} order-3 md:min-w-40`}>
                <div className="text-right md:text-left">
                  <p>{order.devoteeName}</p>
                  <p className="text-sm text-stone-700">{formatPhone(order.phone)}</p>
                </div>
              </td>
              <td role="cell" data-label="Items" className={`${labelled} order-3 md:min-w-48`}>
                <ul className="text-right md:text-left">
                  {order.lines.map((line) => (
                    <li key={line.itemId}>
                      {line.quantity} × {line.name}
                    </li>
                  ))}
                </ul>
              </td>
              <td role="cell" data-label="Total" className={`${labelled} order-3 font-medium`}>
                {formatINR(order.total)}
              </td>
              <td role="cell" data-label="Status" className={`${unlabelled} order-2 col-span-1 items-center justify-end md:justify-start`}>
                <StatusBadge status={order.status} />
              </td>
              <td
                role="cell"
                data-label="Action"
                // only placed orders have a button, so on a phone the others get no empty row
                className={
                  order.status === 'PLACED'
                    ? `${unlabelled} order-4 col-span-2 pt-2 md:text-right`
                    : 'hidden md:table-cell md:px-4 md:py-3 md:text-right'
                }
              >
                {order.status === 'PLACED' ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full whitespace-nowrap text-red-800 md:w-auto"
                    aria-label={`Cancel order ${order.orderNumber}`}
                    onClick={() => onCancel(order)}
                  >
                    Cancel order
                  </Button>
                ) : (
                  <span className="text-sm text-stone-600">
                    <span aria-hidden="true">—</span>
                    <span className="sr-only">No actions</span>
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
