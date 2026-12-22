import * as matchers from '@testing-library/jest-dom/matchers'

// Added to the global `expect` that the tests use. The package's own vitest entry imports
// vitest by itself, and that can end up with a different `expect` than the tests have.
expect.extend(matchers)

// the cart lives in localStorage, so start every test with it empty
beforeEach(() => {
  window.localStorage.clear()
})
