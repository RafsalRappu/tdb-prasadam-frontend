import { todayISO } from '../lib/date'
import { simulateNetwork } from './network'
import { buildSeedOrders, counters, items, temples } from './seed'
import {
  ApiError,
  type Counter,
  type CreateOrderRequest,
  type Item,
  type Order,
  type OrdersQuery,
  type Page,
  type Temple,
} from './types'

export * from './types'
export { configureMockApi, resetMockApiConfig } from './network'

/** Indian mobile number: 10 digits starting 6-9. */
export const PHONE_PATTERN = /^[6-9]\d{9}$/
export const MAX_QUANTITY_PER_ITEM = 20
export const DEFAULT_PAGE_SIZE = 10

// --- in-memory "database" -------------------------------------------------
let orders: Order[] = buildSeedOrders()
let nextOrderSeq = 2000
const ordersByIdempotencyKey = new Map<string, Order>()

/** Test helper: restore the seeded data. */
export function resetMockData(): void {
  orders = buildSeedOrders()
  nextOrderSeq = 2000
  ordersByIdempotencyKey.clear()
}

// --- reads ---------------------------------------------------------------
export function getTemples(): Promise<Temple[]> {
  return simulateNetwork(() => temples)
}

export function getItems(templeId: string): Promise<Item[]> {
  return simulateNetwork(() => items.filter((it) => it.templeId === templeId))
}

export function getCounters(templeId: string): Promise<Counter[]> {
  return simulateNetwork(() => counters.filter((c) => c.templeId === templeId))
}

export function getOrders(query: OrdersQuery = {}): Promise<Page<Order>> {
  return simulateNetwork(() => {
    const pageSize = Math.max(1, query.pageSize ?? DEFAULT_PAGE_SIZE)
    const phoneDigits = (query.phone ?? '').replace(/\D/g, '')

    const matches = orders
      .filter((o) => !query.templeId || o.templeId === query.templeId)
      .filter((o) => !query.collectionDate || o.collectionDate === query.collectionDate)
      .filter((o) => !query.status || o.status === query.status)
      .filter((o) => !phoneDigits || o.phone.includes(phoneDigits))
      // Newest orders first.
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.orderNumber.localeCompare(a.orderNumber))

    const totalPages = Math.max(1, Math.ceil(matches.length / pageSize))
    // Clamp so a stale page number (e.g. from the URL) still returns a valid page.
    const page = Math.min(Math.max(1, query.page ?? 1), totalPages)

    return {
      items: matches.slice((page - 1) * pageSize, page * pageSize),
      total: matches.length,
      page,
      pageSize,
      totalPages,
    }
  })
}

// --- writes --------------------------------------------------------------
export function createOrder(request: CreateOrderRequest): Promise<Order> {
  return simulateNetwork(() => {
    const key = request.idempotencyKey
    const existing = key ? ordersByIdempotencyKey.get(key) : undefined
    if (existing) return existing

    const temple = temples.find((t) => t.id === request.templeId)
    if (!temple) throw new ApiError('VALIDATION', 'Unknown temple.')

    const counter = counters.find((c) => c.id === request.counterId && c.templeId === temple.id)
    if (!counter) throw new ApiError('VALIDATION', 'Please choose a collection counter of this temple.')

    if (!request.devoteeName.trim()) throw new ApiError('VALIDATION', 'Name is required.')
    if (!PHONE_PATTERN.test(request.phone)) throw new ApiError('VALIDATION', 'Enter a valid 10 digit mobile number.')
    if (request.collectionDate < todayISO()) {
      throw new ApiError('VALIDATION', 'Collection date cannot be in the past.')
    }
    if (request.lines.length === 0) throw new ApiError('VALIDATION', 'Add at least one item.')

    const lines = request.lines.map(({ itemId, quantity }) => {
      const item = items.find((it) => it.id === itemId && it.templeId === temple.id)
      if (!item) throw new ApiError('VALIDATION', 'An item in your cart does not exist any more.')
      if (!item.active) throw new ApiError('VALIDATION', `${item.name} is not available.`)
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY_PER_ITEM) {
        throw new ApiError('VALIDATION', `Quantity of ${item.name} must be between 1 and ${MAX_QUANTITY_PER_ITEM}.`)
      }
      // Price is taken from the server's item, never trusted from the client.
      return { itemId: item.id, name: item.name, unitPrice: item.price, quantity }
    })

    const seq = nextOrderSeq++
    const order: Order = {
      id: `order-${seq}`,
      orderNumber: `TDB-${seq}`,
      templeId: temple.id,
      counterId: counter.id,
      counterName: counter.name,
      devoteeName: request.devoteeName.trim(),
      phone: request.phone,
      collectionDate: request.collectionDate,
      lines,
      total: lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),
      status: 'PLACED',
      createdAt: new Date().toISOString(),
    }

    orders.unshift(order)
    if (key) ordersByIdempotencyKey.set(key, order)
    return order
  })
}

export function cancelOrder(orderId: string): Promise<Order> {
  return simulateNetwork(() => {
    const order = orders.find((o) => o.id === orderId)
    if (!order) throw new ApiError('NOT_FOUND', 'Order not found.')
    // Cancelling twice is harmless; a collected order cannot be cancelled.
    if (order.status === 'COLLECTED') {
      throw new ApiError('CONFLICT', 'This order has already been collected and cannot be cancelled.')
    }
    order.status = 'CANCELLED'
    return order
  })
}
