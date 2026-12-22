import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { configureMockApi, resetMockApiConfig, resetMockData } from '../api'
import { CART_STORAGE_KEY } from '../features/cart/cartStorage'
import { renderApp } from '../test/renderApp'

beforeEach(() => {
  resetMockData()
  configureMockApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
})
afterEach(() => {
  resetMockApiConfig()
})

const saveCart = () =>
  localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify({
      templeId: 'sabarimala',
      lines: [
        { itemId: 'sabarimala-item-1', name: 'Aravana', unitPrice: 100, quantity: 2 },
        { itemId: 'sabarimala-item-2', name: 'Appam', unitPrice: 50, quantity: 1 },
      ],
    }),
  )

describe('Routes', () => {
  it('goes from the items to the cart to the collection details', async () => {
    const user = userEvent.setup()
    const { router } = renderApp()
    await screen.findByText('Aravana')

    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await user.click(screen.getByRole('link', { name: 'View cart' }))
    expect(await screen.findByRole('heading', { name: /your cart/i })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/cart')

    await user.click(screen.getByRole('link', { name: 'Continue to collection details' }))
    expect(await screen.findByRole('heading', { name: 'Your order' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/order')
    expect(await screen.findByLabelText('Collection counter')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Prasadam' }))
    expect(await screen.findByRole('heading', { name: 'Prasadam' })).toBeInTheDocument()
    expect(screen.getByText('1 in cart')).toBeInTheDocument()
  })

  it('shows the order summary and the total above the form', async () => {
    saveCart()
    renderApp('/order')

    const summary = await screen.findByRole('region', { name: 'Order summary' })
    expect(within(summary).getByText('2 × Aravana')).toBeInTheDocument()
    expect(within(summary).getByText('1 × Appam')).toBeInTheDocument()
    expect(screen.getByTestId('order-total')).toHaveTextContent('₹250')
    expect(within(summary).getByRole('link', { name: /Change/ })).toHaveAttribute('href', '/cart')
    expect(await screen.findByLabelText('Your name')).toBeInTheDocument()
  })

  it('does not show the form when the cart is empty', async () => {
    renderApp('/order')

    expect(await screen.findByText(/nothing to order yet/i)).toBeInTheDocument()
    expect(screen.queryByLabelText('Your name')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse prasadam' })).toHaveAttribute('href', '/')
  })

  it('opens the cart and the order form straight from the address, like after a refresh', async () => {
    saveCart()
    const first = renderApp('/cart')
    expect(await screen.findByTestId('cart-total')).toHaveTextContent('₹250')
    first.unmount()

    renderApp('/order')
    expect(await screen.findByLabelText('Mobile number')).toBeInTheDocument()
  })

  it('opens the order list from the link in the header', async () => {
    const user = userEvent.setup()
    const { router } = renderApp()
    await screen.findByText('Aravana')

    await user.click(screen.getByRole('link', { name: 'Order list' }))

    expect(await screen.findByRole('heading', { name: 'Order list' })).toBeInTheDocument()
    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/orders')
  })

  it('names every page in the title of the tab, and moves the focus to the heading when the page changes', async () => {
    const user = userEvent.setup()
    renderApp()
    const heading = await screen.findByRole('heading', { name: 'Prasadam' })
    expect(document.title).toBe('Prasadam · TDB Prasadam Pre-order')
    // when the app opens the first Tab must still reach the "Skip to content" link
    expect(heading).not.toHaveFocus()

    await user.click(screen.getByRole('link', { name: 'Cart' }))
    expect(await screen.findByRole('heading', { name: /your cart/i })).toHaveFocus()
    expect(document.title).toBe('Your cart · TDB Prasadam Pre-order')

    await user.click(screen.getByRole('link', { name: 'Order list' }))
    expect(await screen.findByRole('heading', { name: 'Order list' })).toHaveFocus()
    expect(document.title).toBe('Order list · TDB Prasadam Pre-order')
  })

  it('shows a page not found message for an unknown address, with a way back', async () => {
    renderApp('/nothing-here')

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to the prasadam list' })).toHaveAttribute('href', '/')
  })
})
