import { addItem } from './cartSlice'
import { CART_STORAGE_KEY, loadCart } from './cartStorage'
import { createAppStore } from '../../app/store'

const aravana = { id: 's-1', templeId: 'sabarimala', name: 'Aravana', price: 100 }

describe('cart persistence', () => {
  it('a new store starts with the cart saved by an earlier one (page refresh)', () => {
    const first = createAppStore()
    first.dispatch(addItem(aravana))
    first.dispatch(addItem(aravana))

    const afterRefresh = createAppStore()
    expect(afterRefresh.getState().cart.lines).toEqual([
      { itemId: 's-1', name: 'Aravana', unitPrice: 100, quantity: 2 },
    ])
    expect(afterRefresh.getState().cart.templeId).toBe('sabarimala')
  })

  it('removes the saved cart when it becomes empty', () => {
    const store = createAppStore()
    store.dispatch(addItem(aravana))
    expect(localStorage.getItem(CART_STORAGE_KEY)).not.toBeNull()
    store.dispatch({ type: 'cart/clearCart' })
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull()
  })

  it.each([
    ['broken JSON', '{not json'],
    ['wrong shape', JSON.stringify({ lines: 'nope' })],
    ['bad quantity', JSON.stringify({ templeId: 't', lines: [{ itemId: 'a', name: 'A', unitPrice: 10, quantity: -2 }] })],
    ['fractional price', JSON.stringify({ templeId: 't', lines: [{ itemId: 'a', name: 'A', unitPrice: 1.5, quantity: 1 }] })],
  ])('ignores a saved cart with %s', (_label, raw) => {
    localStorage.setItem(CART_STORAGE_KEY, raw)
    expect(loadCart().lines).toEqual([])
  })
})
