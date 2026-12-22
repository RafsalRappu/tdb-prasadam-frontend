import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { configureMockApi, resetMockApiConfig, resetMockData } from '../../api'
import App from '../../app/App'
import { OrderForm } from '../order/OrderForm'
import { addDays, todayISO } from '../../lib/date'
import { CART_STORAGE_KEY } from './cartStorage'
import { renderWithProviders as render } from '../../test/renderApp'

beforeEach(() => {
  resetMockData()
  configureMockApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
})
afterEach(() => {
  resetMockApiConfig()
})

const cart = () => screen.getByRole('region', { name: /your cart/i })
const addToCart = (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(screen.getByRole('button', { name: `Add ${name} to cart` }))

describe('Cart', () => {
  it('shows each line and the total in rupees: 2 Aravana at ₹100 and 1 Appam at ₹50 is ₹250', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Aravana')
    expect(within(cart()).getByText(/your cart is empty/i)).toBeInTheDocument()

    await addToCart(user, 'Aravana')
    await addToCart(user, 'Aravana')
    await addToCart(user, 'Appam')

    const lines = within(cart()).getAllByRole('listitem')
    expect(lines).toHaveLength(2)
    expect(lines[0]).toHaveTextContent('Aravana')
    expect(lines[0]).toHaveTextContent('₹100 each')
    expect(lines[0]).toHaveTextContent('₹200')
    expect(lines[1]).toHaveTextContent('Appam')
    expect(lines[1]).toHaveTextContent('₹50')
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹250')
  })

  it('changes quantities and removes items, and the total follows', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Aravana')
    await addToCart(user, 'Aravana')
    await addToCart(user, 'Appam')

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
    render(<App />)
    await screen.findByText('Aravana')
    await addToCart(user, 'Aravana')

    expect(screen.getByRole('button', { name: 'Decrease quantity of Aravana' })).toBeDisabled()
  })

  it('has no Add button for inactive items', async () => {
    render(<App />)
    await screen.findByText('Ela Ada')

    expect(screen.queryByRole('button', { name: /Add Ela Ada/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add Aravana to cart' })).toBeInTheDocument()
  })

  it('is still there after a page refresh', async () => {
    const user = userEvent.setup()
    const first = render(<App />)
    await screen.findByText('Aravana')
    await addToCart(user, 'Aravana')
    await addToCart(user, 'Aravana')
    await addToCart(user, 'Appam')
    first.unmount() // the page is closed; only localStorage is left

    render(<App />) // a new page load: new store, new query cache
    // The saved cart is there as soon as the page is ready, before the items have loaded.
    expect(await screen.findByRole('region', { name: /your cart/i })).toBeInTheDocument()
    expect(within(cart()).getByText('Aravana')).toBeInTheDocument()
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹250')
    await screen.findByRole('button', { name: 'Add Aravana to cart' })
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹250')
  })

  it('shows the temple of the saved cart after a refresh, not the first temple', async () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        templeId: 'ettumanoor',
        lines: [{ itemId: 'ettumanoor-item-5', name: 'Ada Pradhaman', unitPrice: 130, quantity: 1 }],
      }),
    )
    render(<App />)

    expect(await screen.findByText('Modakam')).toBeInTheDocument() // an Ettumanoor item
    expect(screen.getByLabelText('Temple')).toHaveValue('ettumanoor')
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
    render(<App />)

    expect(await screen.findByText(/no longer available: Ela Ada/)).toBeInTheDocument()
    expect(within(cart()).getByText('₹100 each')).toBeInTheDocument()
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹100')
  })
})

describe('Switching temple with items in the cart', () => {
  async function cartWithAravana() {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Aravana')
    await addToCart(user, 'Aravana')
    await user.selectOptions(screen.getByLabelText('Temple'), 'ettumanoor')
    return user
  }

  it('asks first, and keeps the cart when the devotee says so', async () => {
    const user = await cartWithAravana()
    expect(screen.getByRole('heading', { name: /Switch to Ettumanoor/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Keep my cart' }))

    expect(screen.queryByRole('heading', { name: /Switch to/ })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Temple')).toHaveValue('sabarimala')
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹100')
  })

  it('empties the cart and switches when confirmed', async () => {
    const user = await cartWithAravana()

    await user.click(screen.getByRole('button', { name: 'Empty cart and switch' }))

    expect(await screen.findByText('Ada Pradhaman')).toBeInTheDocument()
    expect(screen.getByLabelText('Temple')).toHaveValue('ettumanoor')
    expect(within(cart()).getByText(/your cart is empty/i)).toBeInTheDocument()
  })

  it('switches straight away when the cart is empty', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Aravana')

    await user.selectOptions(screen.getByLabelText('Temple'), 'ettumanoor')

    expect(await screen.findByText('Ada Pradhaman')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /Switch to/ })).not.toBeInTheDocument()
  })
})

describe('Order form', () => {
  const tomorrow = addDays(todayISO(), 1)

  it('only shows up when there is something in the cart, with the counters of that temple', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Aravana')
    expect(screen.queryByLabelText('Your name')).not.toBeInTheDocument()

    await addToCart(user, 'Aravana')

    const counter = await screen.findByLabelText('Collection counter')
    const names = within(counter).getAllByRole('option').map((o) => o.textContent)
    expect(names[0]).toBe('Choose a counter')
    expect(names.length).toBeGreaterThanOrEqual(3) // placeholder + at least 2 counters
  })

  it('shows a message next to each invalid field when submitting an empty form', async () => {
    const user = userEvent.setup()
    render(<OrderForm templeId="sabarimala" onSubmit={vi.fn()} />)
    await screen.findByLabelText('Collection counter')
    fireEvent.change(screen.getByLabelText('Collection date'), { target: { value: '' } })

    await user.click(screen.getByRole('button', { name: 'Place order' }))

    expect(screen.getByLabelText('Your name')).toHaveAccessibleDescription('Enter your name.')
    expect(screen.getByLabelText('Mobile number')).toHaveAccessibleDescription('Enter your mobile number.')
    expect(screen.getByLabelText('Collection counter')).toHaveAccessibleDescription('Choose a collection counter.')
    expect(screen.getByLabelText('Collection date')).toHaveAccessibleDescription('Choose a collection date.')
    for (const label of ['Your name', 'Mobile number', 'Collection counter', 'Collection date']) {
      expect(screen.getByLabelText(label)).toBeInvalid()
    }
    // Focus goes to the first problem.
    expect(screen.getByLabelText('Your name')).toHaveFocus()
  })

  it('rejects a collection date in the past', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<OrderForm templeId="sabarimala" onSubmit={onSubmit} />)
    await screen.findByLabelText('Collection counter')

    fireEvent.change(screen.getByLabelText('Collection date'), { target: { value: addDays(todayISO(), -1) } })
    await user.click(screen.getByRole('button', { name: 'Place order' }))

    expect(screen.getByLabelText('Collection date')).toHaveAccessibleDescription(/cannot be in the past/i)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('shows a field message as soon as the devotee leaves the field', async () => {
    const user = userEvent.setup()
    render(<OrderForm templeId="sabarimala" onSubmit={vi.fn()} />)

    await user.type(screen.getByLabelText('Mobile number'), '12345')
    expect(screen.getByLabelText('Mobile number')).not.toBeInvalid() // still typing
    await user.tab()

    expect(screen.getByLabelText('Mobile number')).toHaveAccessibleDescription(/valid 10-digit/i)
  })

  it('sends clean values when everything is valid, today included', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<OrderForm templeId="sabarimala" onSubmit={onSubmit} />)
    const counter = await screen.findByLabelText('Collection counter')

    await user.type(screen.getByLabelText('Your name'), '  Rafsal V B ')
    await user.type(screen.getByLabelText('Mobile number'), '+91 98765 43210')
    const counterOption = within(counter).getAllByRole('option')[1]
    await user.selectOptions(counter, counterOption)
    expect(screen.getByLabelText('Collection date')).toHaveValue(todayISO())
    await user.click(screen.getByRole('button', { name: 'Place order' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith({
      devoteeName: 'Rafsal V B',
      phone: '9876543210',
      counterId: counterOption.getAttribute('value'),
      collectionDate: todayISO(),
    })
    expect(screen.queryByText(/enter your/i)).not.toBeInTheDocument()
  })

  it('accepts a future collection date', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<OrderForm templeId="sabarimala" onSubmit={onSubmit} />)
    const counter = await screen.findByLabelText('Collection counter')
    await user.type(screen.getByLabelText('Your name'), 'Rafsal')
    await user.type(screen.getByLabelText('Mobile number'), '9876543210')
    await user.selectOptions(counter, within(counter).getAllByRole('option')[1])
    fireEvent.change(screen.getByLabelText('Collection date'), { target: { value: tomorrow } })

    await user.click(screen.getByRole('button', { name: 'Place order' }))

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ collectionDate: tomorrow }))
  })

  it('shows an error with retry when the counters cannot be loaded', async () => {
    const user = userEvent.setup()
    configureMockApi({ failureRate: 1 })
    render(<OrderForm templeId="sabarimala" onSubmit={vi.fn()} />)

    expect(await screen.findByRole('alert')).toHaveTextContent(/collection counters/i)

    configureMockApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByLabelText('Collection counter')).toBeInTheDocument()
  })
})

describe('Cart bar (phones)', () => {
  it('shows the item count and total with a link to the cart, only when there is something in the cart', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Aravana')
    expect(screen.queryByRole('link', { name: 'View cart' })).not.toBeInTheDocument()

    await addToCart(user, 'Aravana')
    await addToCart(user, 'Appam')

    const link = screen.getByRole('link', { name: 'View cart' })
    expect(link).toHaveAttribute('href', '#cart')
    expect(link.parentElement).toHaveTextContent('2 items · ₹150')
  })
})
