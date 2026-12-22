import { addDays, todayISO } from '../lib/date'
import {
  ApiError,
  cancelOrder,
  configureMockApi,
  createOrder,
  getCounters,
  getItems,
  getOrders,
  getTemples,
  resetMockApiConfig,
  resetMockData,
  type CreateOrderRequest,
} from './index'

const validRequest = (overrides: Partial<CreateOrderRequest> = {}): CreateOrderRequest => ({
  templeId: 'sabarimala',
  counterId: 'sabarimala-main',
  devoteeName: 'Test Devotee',
  phone: '9876543210',
  collectionDate: todayISO(),
  lines: [{ itemId: 'sabarimala-item-1', quantity: 2 }],
  ...overrides,
})

beforeEach(() => {
  resetMockData()
  configureMockApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
})
afterEach(() => resetMockApiConfig())

describe('mock API seed data', () => {
  it('has 2+ temples with 8-10 items and 2+ counters each, and ~50 orders', async () => {
    const temples = await getTemples()
    expect(temples.length).toBeGreaterThanOrEqual(2)
    for (const temple of temples) {
      const { total } = await getItems(temple.id, { pageSize: 1 })
      expect(total).toBeGreaterThanOrEqual(8)
      expect(total).toBeLessThanOrEqual(10)
      expect((await getCounters(temple.id)).length).toBeGreaterThanOrEqual(2)
    }
    expect((await getOrders({ pageSize: 1 })).total).toBe(50)
  })
})

describe('getItems', () => {
  it('returns one page at a time, with the items that can be ordered first', async () => {
    const first = await getItems('sabarimala', { pageSize: 5 })
    const second = await getItems('sabarimala', { page: 2, pageSize: 5 })

    expect(first).toMatchObject({ page: 1, pageSize: 5, total: 9, totalPages: 2 })
    expect(first.items).toHaveLength(5)
    expect(second.items).toHaveLength(4)
    const all = [...first.items, ...second.items]
    expect(new Set(all.map((it) => it.id)).size).toBe(9) // no item twice, none missing
    expect(all.map((it) => it.active)).toEqual([...all.map((it) => it.active)].sort((a, b) => Number(b) - Number(a)))
    expect(all.every((it) => it.templeId === 'sabarimala')).toBe(true)
  })

  it('searches by part of the name, ignoring case', async () => {
    const found = await getItems('sabarimala', { search: ' ARA ' })
    expect(found.items.map((it) => it.name)).toEqual(['Aravana'])
    expect((await getItems('sabarimala', { search: 'pizza' })).total).toBe(0)
  })

  it('gives the closest real page for a page that is too high', async () => {
    const page = await getItems('sabarimala', { page: 99, pageSize: 5 })
    expect(page.page).toBe(2)
    expect(page.items).toHaveLength(4)
  })

  it('looks up items by id, inactive ones included', async () => {
    const found = await getItems('sabarimala', { ids: ['sabarimala-item-1', 'sabarimala-item-9', 'ettumanoor-item-1'], pageSize: 3 })
    expect(found.items.map((it) => it.id)).toEqual(['sabarimala-item-1', 'sabarimala-item-9'])
    expect((await getItems('sabarimala', { ids: [] })).total).toBe(0)
  })
})

describe('failure simulation', () => {
  it('rejects with a network error when the failure rate is 1', async () => {
    configureMockApi({ failureRate: 1 })
    await expect(getTemples()).rejects.toMatchObject({ code: 'NETWORK' })
  })
})

describe('createOrder', () => {
  it('computes the total from server prices', async () => {
    const order = await createOrder(
      validRequest({
        lines: [
          { itemId: 'sabarimala-item-1', quantity: 2 }, // Aravana 100
          { itemId: 'sabarimala-item-2', quantity: 1 }, // Appam 50
        ],
      }),
    )
    expect(order.total).toBe(250)
    expect(order.status).toBe('PLACED')
  })

  it('returns the same order for a repeated idempotency key', async () => {
    const before = (await getOrders({})).total
    const first = await createOrder(validRequest({ idempotencyKey: 'abc' }))
    const second = await createOrder(validRequest({ idempotencyKey: 'abc' }))
    expect(second.id).toBe(first.id)
    expect((await getOrders({})).total).toBe(before + 1)
  })

  it.each([
    ['a past date', { collectionDate: addDays(todayISO(), -1) }],
    ['an invalid phone', { phone: '12345' }],
    ['an inactive item', { lines: [{ itemId: 'sabarimala-item-9', quantity: 1 }] }],
    ['a counter of another temple', { counterId: 'ettumanoor-east' }],
    ['no items', { lines: [] }],
  ])('rejects %s', async (_label, overrides) => {
    await expect(createOrder(validRequest(overrides))).rejects.toBeInstanceOf(ApiError)
  })
})

describe('getOrders', () => {
  it('filters by status and paginates', async () => {
    const page = await getOrders({ status: 'CANCELLED', pageSize: 3 })
    expect(page.items.every((o) => o.status === 'CANCELLED')).toBe(true)
    expect(page.items.length).toBeLessThanOrEqual(3)
    expect(page.totalPages).toBe(Math.max(1, Math.ceil(page.total / 3)))
  })

  it('searches by part of a phone number', async () => {
    const [first] = (await getOrders({ pageSize: 1 })).items
    const found = await getOrders({ phone: first.phone.slice(2, 8) })
    expect(found.items.some((o) => o.id === first.id)).toBe(true)
  })

  it('clamps an out-of-range page', async () => {
    const page = await getOrders({ page: 999 })
    expect(page.page).toBe(page.totalPages)
  })
})

describe('cancelOrder', () => {
  it('cancels a placed order', async () => {
    const order = await createOrder(validRequest())
    expect((await cancelOrder(order.id)).status).toBe('CANCELLED')
  })

  it('refuses to cancel a collected order', async () => {
    const [collected] = (await getOrders({ status: 'COLLECTED' })).items
    await expect(cancelOrder(collected.id)).rejects.toMatchObject({ code: 'CONFLICT' })
  })
})
