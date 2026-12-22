import '@testing-library/jest-dom/vitest'

// The cart is saved in localStorage; every test starts with a clean one.
beforeEach(() => {
  window.localStorage.clear()
})
