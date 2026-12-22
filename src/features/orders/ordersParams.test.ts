import { parseOrdersParams, toSearchParams } from './ordersParams'

const parse = (query: string) => parseOrdersParams(new URLSearchParams(query))

describe('orders URL parameters', () => {
  it('reads every filter and the page', () => {
    expect(parse('temple=sabarimala&date=2026-12-24&status=PLACED&phone=98765&page=3')).toEqual({
      templeId: 'sabarimala',
      collectionDate: '2026-12-24',
      status: 'PLACED',
      phone: '98765',
      page: 3,
    })
  })

  it('has page 1 and no filters for an empty URL', () => {
    expect(parse('')).toEqual({
      templeId: undefined,
      collectionDate: undefined,
      status: undefined,
      phone: undefined,
      page: 1,
    })
  })

  it.each(['0', '-4', '2.5', 'abc', ''])('treats the page "%s" as page 1', (page) => {
    expect(parse(`page=${page}`).page).toBe(1)
  })

  it('ignores values that are not valid', () => {
    const filters = parse('status=DONE&date=2026-02-30&temple=<script>&phone=abc')
    expect(filters).toMatchObject({ status: undefined, collectionDate: undefined, templeId: undefined, phone: undefined })
  })

  it('keeps only digits of the phone number, at most 10', () => {
    expect(parse('phone=98 76-5432109999').phone).toBe('9876543210')
  })

  it('writes only what is not the default', () => {
    expect(toSearchParams({ page: 1 }).toString()).toBe('')
    expect(toSearchParams({ status: 'CANCELLED', page: 2 }).toString()).toBe('status=CANCELLED&page=2')
  })
})
