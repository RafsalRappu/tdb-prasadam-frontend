import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { MAX_QUANTITY_PER_ITEM, type Item, type Rupees } from '../../api'

export interface CartLine {
  itemId: string
  name: string
  /** Price when the item was added. Refreshed whenever the item list is loaded. */
  unitPrice: Rupees
  quantity: number
}

export interface CartState {
  /** A cart holds items of one temple only. `null` while the cart is empty. */
  templeId: string | null
  lines: CartLine[]
  /** Names of items taken out because they are no longer available (shown once, not saved). */
  removedNames: string[]
}

export const initialCartState: CartState = { templeId: null, lines: [], removedNames: [] }

const clampQuantity = (q: number) => Math.min(MAX_QUANTITY_PER_ITEM, Math.max(1, Math.floor(q)))

const cartSlice = createSlice({
  name: 'cart',
  initialState: initialCartState,
  reducers: {
    addItem(state, action: PayloadAction<Pick<Item, 'id' | 'templeId' | 'name' | 'price'>>) {
      const { id, templeId, name, price } = action.payload
      // Items of another temple cannot be mixed in: start a new cart for that temple.
      if (state.templeId !== templeId) {
        state.templeId = templeId
        state.lines = []
      }
      const line = state.lines.find((l) => l.itemId === id)
      if (line) line.quantity = clampQuantity(line.quantity + 1)
      else state.lines.push({ itemId: id, name, unitPrice: price, quantity: 1 })
    },
    setQuantity(state, action: PayloadAction<{ itemId: string; quantity: number }>) {
      const line = state.lines.find((l) => l.itemId === action.payload.itemId)
      if (line && Number.isFinite(action.payload.quantity)) line.quantity = clampQuantity(action.payload.quantity)
    },
    removeItem(state, action: PayloadAction<string>) {
      state.lines = state.lines.filter((l) => l.itemId !== action.payload)
      if (state.lines.length === 0) state.templeId = null
    },
    clearCart() {
      return initialCartState
    },
    /**
     * Called with the fresh item list of a temple. Drops lines whose item is gone or
     * inactive and updates prices, so the cart never shows stale data (for example
     * after a refresh the next day). Ignored when the list is of another temple.
     */
    syncWithCatalog(state, action: PayloadAction<{ templeId: string; items: Item[] }>) {
      if (state.templeId !== action.payload.templeId) return
      const byId = new Map(action.payload.items.map((item) => [item.id, item]))
      const kept: CartLine[] = []
      for (const line of state.lines) {
        const item = byId.get(line.itemId)
        if (item?.active) kept.push({ ...line, name: item.name, unitPrice: item.price })
        else state.removedNames.push(line.name)
      }
      state.lines = kept
      if (kept.length === 0) state.templeId = null
    },
    dismissRemovedNotice(state) {
      state.removedNames = []
    },
  },
})

export const { addItem, setQuantity, removeItem, clearCart, syncWithCatalog, dismissRemovedNotice } = cartSlice.actions
export const cartReducer = cartSlice.reducer

export const lineTotal = (line: CartLine): Rupees => line.unitPrice * line.quantity
export const cartTotal = (lines: CartLine[]): Rupees => lines.reduce((sum, l) => sum + lineTotal(l), 0)
export const cartCount = (lines: CartLine[]): number => lines.reduce((sum, l) => sum + l.quantity, 0)
