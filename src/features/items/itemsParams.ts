export const ITEMS_PAGE_SIZE = 5
const MAX_SEARCH_LENGTH = 40
const MAX_PAGE = 10_000

export interface ItemsParams {
  templeId?: string
  search: string
  /** starts at 1 */
  page: number
}

// The URL is typed by people (or edited), so every value is checked and bad ones are ignored.
export function parseItemsParams(params: URLSearchParams): ItemsParams {
  const templeId = params.get('temple') ?? ''
  const page = Number(params.get('page'))

  return {
    templeId: /^[a-z0-9-]{1,40}$/.test(templeId) ? templeId : undefined,
    search: (params.get('q') ?? '').trim().slice(0, MAX_SEARCH_LENGTH),
    page: Number.isInteger(page) && page >= 1 ? Math.min(page, MAX_PAGE) : 1,
  }
}

// Only what differs from the defaults goes in the URL, so a plain list has a clean address
export function toSearchParams({ templeId, search, page }: ItemsParams): URLSearchParams {
  const params = new URLSearchParams()
  if (templeId) params.set('temple', templeId)
  if (search) params.set('q', search)
  if (page > 1) params.set('page', String(page))
  return params
}
