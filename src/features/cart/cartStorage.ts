import * as yup from 'yup'
import { MAX_QUANTITY_PER_ITEM } from '../../api'
import { initialCartState, type CartState } from './cartSlice'

export const CART_STORAGE_KEY = 'tdb-prasadam-cart-v1'

const savedCartSchema = yup.object({
  templeId: yup.string().required(),
  lines: yup
    .array()
    .of(
      yup
        .object({
          itemId: yup.string().required(),
          name: yup.string().required(),
          unitPrice: yup.number().integer().min(0).required(),
          quantity: yup.number().integer().min(1).max(MAX_QUANTITY_PER_ITEM).required(),
        })
        .required(),
    )
    .min(1)
    .required(),
})

// If anything is wrong with the saved data (broken JSON, edited by hand, old
// format) we just start with an empty cart.
export function loadCart(): CartState {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return initialCartState
    const saved = savedCartSchema.validateSync(JSON.parse(raw), { strict: true })
    return { templeId: saved.templeId, lines: saved.lines, removedNames: [] }
  } catch {
    return initialCartState
  }
}

export function saveCart(cart: CartState): void {
  try {
    if (cart.lines.length === 0) window.localStorage.removeItem(CART_STORAGE_KEY)
    else window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ templeId: cart.templeId, lines: cart.lines }))
  } catch {
    // storage can be full or blocked (private mode), the cart still works until the page is closed
  }
}
