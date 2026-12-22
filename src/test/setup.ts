import '@testing-library/jest-dom/vitest'

// the cart lives in localStorage, so start every test with it empty
beforeEach(() => {
  window.localStorage.clear()
})
