import { MAX_QUANTITY_PER_ITEM, type Item } from '../../api'
import {
  addItem,
  cartCount,
  cartReducer,
  cartTotal,
  clearCart,
  initialCartState,
  removeItem,
  setQuantity,
  syncWithCatalog,
} from './cartSlice'

const aravana: Item = { id: 's-1', templeId: 'sabarimala', name: 'Aravana', price: 100, active: true }
const appam: Item = { id: 's-2', templeId: 'sabarimala', name: 'Appam', price: 50, active: true }
const otherTempleItem: Item = { id: 'e-1', templeId: 'ettumanoor', name: 'Aravana', price: 90, active: true }

const add = (state = initialCartState, item: Item) => cartReducer(state, addItem(item))

describe('cart', () => {
  it('adding the same item again increases its quantity', () => {
    const state = add(add(undefined, aravana), aravana)
    expect(state.lines).toEqual([{ itemId: 's-1', name: 'Aravana', unitPrice: 100, quantity: 2 }])
  })

  it('2 Aravana at ₹100 and 1 Appam at ₹50 total ₹250', () => {
    let state = add(add(add(undefined, aravana), aravana), appam)
    expect(cartTotal(state.lines)).toBe(250)
    expect(cartCount(state.lines)).toBe(3)
    state = cartReducer(state, setQuantity({ itemId: 's-2', quantity: 3 }))
    expect(cartTotal(state.lines)).toBe(350)
  })

  it('keeps quantity between 1 and the maximum', () => {
    let state = add(undefined, aravana)
    state = cartReducer(state, setQuantity({ itemId: 's-1', quantity: 0 }))
    expect(state.lines[0].quantity).toBe(1)
    state = cartReducer(state, setQuantity({ itemId: 's-1', quantity: 999 }))
    expect(state.lines[0].quantity).toBe(MAX_QUANTITY_PER_ITEM)
    state = cartReducer(state, setQuantity({ itemId: 's-1', quantity: Number.NaN }))
    expect(state.lines[0].quantity).toBe(MAX_QUANTITY_PER_ITEM)
    state = add(state, aravana)
    expect(state.lines[0].quantity).toBe(MAX_QUANTITY_PER_ITEM)
  })

  it('removing the last item empties the cart and frees the temple', () => {
    const state = cartReducer(add(undefined, aravana), removeItem('s-1'))
    expect(state).toEqual(initialCartState)
  })

  it('an item from another temple starts a new cart', () => {
    const state = add(add(undefined, aravana), otherTempleItem)
    expect(state.templeId).toBe('ettumanoor')
    expect(state.lines).toHaveLength(1)
  })

  it('clearCart empties everything', () => {
    expect(cartReducer(add(undefined, aravana), clearCart())).toEqual(initialCartState)
  })

  describe('syncWithCatalog', () => {
    it('updates prices and drops items that are inactive or gone, remembering their names', () => {
      const state = add(add(add(undefined, aravana), appam), { ...aravana, id: 's-3', name: 'Adirasam' })
      const next = cartReducer(
        state,
        syncWithCatalog({ templeId: 'sabarimala', items: [{ ...aravana, price: 110 }, { ...appam, active: false }] }),
      )
      expect(next.lines).toEqual([{ itemId: 's-1', name: 'Aravana', unitPrice: 110, quantity: 1 }])
      expect(next.removedNames).toEqual(['Appam', 'Adirasam'])
    })

    it('frees the temple when nothing is left', () => {
      const next = cartReducer(add(undefined, aravana), syncWithCatalog({ templeId: 'sabarimala', items: [] }))
      expect(next.lines).toEqual([])
      expect(next.templeId).toBeNull()
    })

    it('ignores the item list of another temple', () => {
      const state = add(undefined, aravana)
      expect(cartReducer(state, syncWithCatalog({ templeId: 'ettumanoor', items: [] }))).toBe(state)
    })
  })
})
