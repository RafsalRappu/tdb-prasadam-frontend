import { configureStore } from '@reduxjs/toolkit'
import { cartReducer } from '../features/cart/cartSlice'
import { loadCart, saveCart } from '../features/cart/cartStorage'

/** A new store per call, so tests do not share state. */
export function createAppStore() {
  const store = configureStore({
    reducer: { cart: cartReducer },
    preloadedState: { cart: loadCart() },
  })

  let saved = store.getState().cart.lines
  store.subscribe(() => {
    const { cart } = store.getState()
    // only save when the cart changed
    if (cart.lines !== saved) {
      saved = cart.lines
      saveCart(cart)
    }
  })

  return store
}

export type AppStore = ReturnType<typeof createAppStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
