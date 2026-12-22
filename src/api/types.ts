/** Money is always stored as whole rupees (integer), never floats. */
export type Rupees = number

/** Calendar date as `YYYY-MM-DD` in the temple's (local) time zone. */
export type ISODate = string

export interface Temple {
  id: string
  name: string
  location: string
}

export interface Item {
  id: string
  templeId: string
  name: string
  price: Rupees
  active: boolean
}

export interface Counter {
  id: string
  templeId: string
  name: string
}

export type OrderStatus = 'PLACED' | 'COLLECTED' | 'CANCELLED'

export interface OrderLine {
  itemId: string
  name: string
  /** Unit price at the time the order was placed. */
  unitPrice: Rupees
  quantity: number
}

export interface Order {
  id: string
  /** Human friendly number shown to devotees and read out at the counter. */
  orderNumber: string
  templeId: string
  counterId: string
  counterName: string
  devoteeName: string
  /** 10 digit Indian mobile number, digits only. */
  phone: string
  collectionDate: ISODate
  lines: OrderLine[]
  total: Rupees
  status: OrderStatus
  createdAt: string
}

export interface CreateOrderRequest {
  templeId: string
  counterId: string
  devoteeName: string
  phone: string
  collectionDate: ISODate
  lines: { itemId: string; quantity: number }[]
  /**
   * Added to the original signature. Sending the same key twice returns the
   * order that was created the first time instead of creating a second one.
   */
  idempotencyKey?: string
}

export interface OrdersQuery {
  templeId?: string
  collectionDate?: ISODate
  status?: OrderStatus
  /** Matches any phone number that contains these digits. */
  phone?: string
  /** 1-based. */
  page?: number
  pageSize?: number
}

export interface ItemsQuery {
  /** Case-insensitive part of the name. */
  search?: string
  /** Only these items (the cart uses it to check its lines). */
  ids?: string[]
  /** 1-based. */
  page?: number
  pageSize?: number
}

export interface Page<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type ApiErrorCode = 'NETWORK' | 'VALIDATION' | 'NOT_FOUND' | 'CONFLICT'

export class ApiError extends Error {
  readonly code: ApiErrorCode

  constructor(code: ApiErrorCode, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}
