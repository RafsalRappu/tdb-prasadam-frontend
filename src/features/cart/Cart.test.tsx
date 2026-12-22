import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { configureMockApi, resetMockApiConfig, resetMockData } from '../../api'
import { renderApp } from '../../test/renderApp'
import { CART_STORAGE_KEY } from './cartStorage'

beforeEach(() => {
  resetMockData()
  configureMockApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
})
afterEach(() => {
  resetMockApiConfig()
})

type User = ReturnType<typeof userEvent.setup>

const cart = () => screen.getByRole('region', { name: /your cart/i })
const addToCart = (user: User, name: string) => user.click(screen.getByRole('button', { name: `Add ${name} to cart` }))
const openCart = async (user: User) => {
  await user.click(screen.getByRole('link', { name: 'View cart' }))
  return screen.findByRole('region', { name: /your cart/i })
}

describe('Cart page', () => {
  it('shows each line and the total in rupees: 2 Aravana at ₹100 and 1 Appam at ₹50 is ₹250', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Aravana')

    await addToCart(user, 'Aravana')
    await addToCart(user, 'Aravana')
    await addToCart(user, 'Appam')
    await openCart(user)

    const lines = within(cart()).getAllByRole('listitem')
    expect(lines).toHaveLength(2)
    expect(lines[0]).toHaveTextContent('Aravana')
    expect(lines[0]).toHaveTextContent('₹100 each')
    expect(lines[0]).toHaveTextContent('₹200')
    expect(lines[1]).toHaveTextContent('Appam')
    expect(lines[1]).toHaveTextContent('₹50')
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹250')
  })

  it('says so when the cart is empty and links back to the items', async () => {
    renderApp('/cart')

    expect(await screen.findByText(/your cart is empty/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse prasadam' })).toHaveAttribute('href', '/')
    expect(screen.queryByRole('link', { name: /Continue to collection details/ })).not.toBeInTheDocument()
  })

  it('changes quantities and removes items, and the total follows', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Aravana')
    await addToCart(user, 'Aravana')
    await addToCart(user, 'Appam')
    await openCart(user)

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Appam' }))
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Appam' }))
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹250') // 100 + 3 x 50

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Appam' }))
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹200')

    await user.click(screen.getByRole('button', { name: 'Remove Appam from cart' }))
    expect(within(cart()).queryByText('Appam')).not.toBeInTheDocument()
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹100')

    await user.click(screen.getByRole('button', { name: 'Remove Aravana from cart' }))
    expect(within(cart()).getByText(/your cart is empty/i)).toBeInTheDocument()
    expect(screen.queryByTestId('cart-total')).not.toBeInTheDocument()
  })

  it('does not let the quantity go below 1', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Aravana')
    await addToCart(user, 'Aravana')
    await openCart(user)

    expect(screen.getByRole('button', { name: 'Decrease quantity of Aravana' })).toBeDisabled()
  })

  it('goes on to the collection details, or back to add more items of the same temple', async () => {
    const user = userEvent.setup()
    renderApp('/?temple=ettumanoor')
    await screen.findByText('Ada Pradhaman')
    await addToCart(user, 'Ada Pradhaman')
    await openCart(user)

    expect(screen.getByRole('link', { name: 'Add more items' })).toHaveAttribute('href', '/?temple=ettumanoor')
    expect(screen.getByRole('link', { name: 'Continue to collection details' })).toHaveAttribute('href', '/order')
  })
})

describe('Refreshing the page', () => {
  it('keeps the cart', async () => {
    const user = userEvent.setup()
    const first = renderApp()
    await screen.findByText('Aravana')
    await addToCart(user, 'Aravana')
    await addToCart(user, 'Aravana')
    await addToCart(user, 'Appam')
    first.unmount() // the page is closed; only localStorage is left

    renderApp('/cart') // a new page load: new store, new query cache
    // The saved cart is there as soon as the page is ready, before the server has been asked anything.
    expect(await screen.findByRole('region', { name: /your cart/i })).toBeInTheDocument()
    expect(within(cart()).getByText('Aravana')).toBeInTheDocument()
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹250')
    await screen.findByRole('link', { name: 'Continue to collection details' })
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹250')
  })

  it('shows the temple of the saved cart on the items page, not the first temple', async () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        templeId: 'ettumanoor',
        lines: [{ itemId: 'ettumanoor-item-5', name: 'Ada Pradhaman', unitPrice: 130, quantity: 1 }],
      }),
    )
    renderApp()

    expect(await screen.findByText('Pal Payasam')).toBeInTheDocument()
    expect(screen.getByText('Ada Pradhaman')).toBeInTheDocument() // only Ettumanoor sells it
    expect(screen.getByLabelText('Temple')).toHaveValue('ettumanoor')
    expect(screen.getByText('1 in cart')).toBeInTheDocument()
  })

  it('takes out saved items that are no longer available and says so', async () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        templeId: 'sabarimala',
        lines: [
          { itemId: 'sabarimala-item-1', name: 'Aravana', unitPrice: 95, quantity: 1 }, // price has changed since
          { itemId: 'sabarimala-item-9', name: 'Ela Ada', unitPrice: 45, quantity: 2 }, // inactive now
        ],
      }),
    )
    renderApp('/cart')

    expect(await screen.findByText(/no longer available: Ela Ada/)).toBeInTheDocument()
    expect(within(cart()).getByText('₹100 each')).toBeInTheDocument()
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹100')
  })
})

describe('Switching temple with items in the cart', () => {
  async function cartWithAravana() {
    const user = userEvent.setup()
    const app = renderApp()
    await screen.findByText('Aravana')
    await addToCart(user, 'Aravana')
    await user.selectOptions(screen.getByLabelText('Temple'), 'ettumanoor')
    return { user, ...app }
  }

  it('asks first, and keeps the cart when the devotee says so', async () => {
    const { user, store, router } = await cartWithAravana()
    expect(screen.getByRole('heading', { name: /Switch to Ettumanoor/ })).toBeInTheDocument()
    expect(screen.getByLabelText('Temple')).toHaveValue('sabarimala') // still the temple of the cart
    expect(screen.getByText('Aravana')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Keep my cart' }))

    expect(screen.queryByRole('heading', { name: /Switch to/ })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Temple')).toHaveValue('sabarimala')
    expect(store.getState().cart.lines).toHaveLength(1)
    expect(router.state.location.search).toBe('?temple=sabarimala')
  })

  it('empties the cart and switches when confirmed', async () => {
    const { user, store } = await cartWithAravana()

    await user.click(screen.getByRole('button', { name: 'Empty cart and switch' }))

    expect(await screen.findByText('Ada Pradhaman')).toBeInTheDocument()
    expect(screen.getByLabelText('Temple')).toHaveValue('ettumanoor')
    expect(store.getState().cart.lines).toHaveLength(0)
  })

  it('also asks when the address of another temple is opened with a full cart, so the cart is never lost silently', async () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        templeId: 'sabarimala',
        lines: [{ itemId: 'sabarimala-item-1', name: 'Aravana', unitPrice: 100, quantity: 1 }],
      }),
    )
    renderApp('/?temple=ettumanoor')

    expect(await screen.findByRole('heading', { name: /Switch to Ettumanoor/ })).toBeInTheDocument()
    expect(await screen.findByText('Aravana')).toBeInTheDocument()
  })

  it('switches straight away when the cart is empty', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Aravana')

    await user.selectOptions(screen.getByLabelText('Temple'), 'ettumanoor')

    expect(await screen.findByText('Ada Pradhaman')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /Switch to/ })).not.toBeInTheDocument()
  })
})

describe('Cart bar and cart link', () => {
  it('show the item count and total with a link to the cart, only when there is something in the cart', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Aravana')
    expect(screen.queryByRole('link', { name: 'View cart' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cart' })).toBeInTheDocument()

    await addToCart(user, 'Aravana')
    await addToCart(user, 'Appam')

    const link = screen.getByRole('link', { name: 'View cart' })
    expect(link).toHaveAttribute('href', '/cart')
    expect(link.parentElement).toHaveTextContent('2 items · ₹150')
    expect(screen.getByRole('link', { name: 'Cart (2 items)' })).toHaveAttribute('href', '/cart')
  })
})
