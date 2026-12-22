import { MAX_QUANTITY_PER_ITEM } from '../../api'
import { initialCartState, type CartLine, type CartState } from './cartSlice'

export const CART_STORAGE_KEY = 'tdb-prasadam-cart-v1'

const isLine = (value: unknown): value is CartLine => {
  if (typeof value !== 'object' || value === null) return false
  const l = value as Record<string, unknown>
  return (
    typeof l.itemId === 'string' &&
    typeof l.name === 'string' &&
    Number.isInteger(l.unitPrice) &&
    (l.unitPrice as number) >= 0 &&
    Number.isInteger(l.quantity) &&
    (l.quantity as number) >= 1 &&
    (l.quantity as number) <= MAX_QUANTITY_PER_ITEM
  )
}

/**
 * Reads the saved cart. Anything unexpected (no storage, broken JSON, edited
 * by hand, old format) gives an empty cart instead of crashing the app.
 */
export function loadCart(): CartState {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return initialCartState
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return initialCartState
    const { templeId, lines } = parsed as { templeId?: unknown; lines?: unknown }
    if (typeof templeId !== 'string' || !Array.isArray(lines) || lines.length === 0 || !lines.every(isLine)) {
      return initialCartState
    }
    return { templeId, lines, removedNames: [] }
  } catch {
    return initialCartState
  }
}

export function saveCart(cart: CartState): void {
  try {
    if (cart.lines.length === 0) window.localStorage.removeItem(CART_STORAGE_KEY)
    else window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ templeId: cart.templeId, lines: cart.lines }))
  } catch {
    // Private mode or storage full: the cart still works, it just won't survive a refresh.
  }
}
