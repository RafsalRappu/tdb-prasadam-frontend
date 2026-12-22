import type { ISODate, OrderStatus } from '../../api'
import { isISODate } from '../../lib/date'

export const ORDER_STATUSES: OrderStatus[] = ['PLACED', 'COLLECTED', 'CANCELLED']
export const ORDERS_PAGE_SIZE = 10
const MAX_PAGE = 10_000

export interface OrdersFilters {
  templeId?: string
  collectionDate?: ISODate
  status?: OrderStatus
  /** digits only */
  phone?: string
  /** starts at 1 */
  page: number
}

// The URL is typed by people (or edited), so every value is checked and bad ones are ignored.
export function parseOrdersParams(params: URLSearchParams): OrdersFilters {
  const templeId = params.get('temple') ?? ''
  const date = params.get('date') ?? ''
  const status = params.get('status') ?? ''
  const phone = (params.get('phone') ?? '').replace(/\D/g, '').slice(0, 10)
  const page = Number(params.get('page'))

  return {
    templeId: /^[a-z0-9-]{1,40}$/.test(templeId) ? templeId : undefined,
    collectionDate: isISODate(date) ? date : undefined,
    status: ORDER_STATUSES.find((s) => s === status),
    phone: phone || undefined,
    page: Number.isInteger(page) && page >= 1 ? Math.min(page, MAX_PAGE) : 1,
  }
}

// Only what differs from the defaults goes in the URL, so a plain list has a clean address
export function toSearchParams(filters: OrdersFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.templeId) params.set('temple', filters.templeId)
  if (filters.collectionDate) params.set('date', filters.collectionDate)
  if (filters.status) params.set('status', filters.status)
  if (filters.phone) params.set('phone', filters.phone)
  if (filters.page > 1) params.set('page', String(filters.page))
  return params
}

export const hasActiveFilters = (filters: OrdersFilters): boolean =>
  Boolean(filters.templeId || filters.collectionDate || filters.status || filters.phone)
