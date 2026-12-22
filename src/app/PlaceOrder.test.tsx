import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, configureMockApi, createOrder, getOrders, resetMockApiConfig, resetMockData } from '../api'
import { CART_STORAGE_KEY } from '../features/cart/cartStorage'
import { formatDate } from '../lib/date'
import { renderApp } from '../test/renderApp'

// the real createOrder, but the tests can see how often and with what it was called
vi.mock('../api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api')>()
  return { ...actual, createOrder: vi.fn(actual.createOrder) }
})

beforeEach(() => {
  resetMockData()
  configureMockApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
  vi.mocked(createOrder).mockClear()
  // 2 Aravana at ₹100 and 1 Appam at ₹50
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
})
afterEach(() => {
  resetMockApiConfig()
})

type User = ReturnType<typeof userEvent.setup>

const placeButton = () => screen.getByRole('button', { name: /^Place order$|^Placing order/ })
const orderCount = async () => (await getOrders({ pageSize: 1 })).total
const keyOfCall = (n: number) => vi.mocked(createOrder).mock.calls[n][0].idempotencyKey

async function fillForm(user: User) {
  const counter = await screen.findByLabelText('Collection counter')
  await user.type(screen.getByLabelText('Your name'), 'Rafsal V B')
  await user.type(screen.getByLabelText('Mobile number'), '9876543210')
  await user.selectOptions(counter, 'sabarimala-main')
}

async function openOrderForm() {
  const user = userEvent.setup()
  const app = renderApp('/order')
  await fillForm(user)
  return { user, ...app }
}

describe('Placing the order', () => {
  it('shows the order number, counter and total, and empties the cart', async () => {
    const { user, store } = await openOrderForm()

    await user.click(placeButton())

    const heading = await screen.findByRole('heading', { name: 'Your order is placed' })
    expect(heading).toHaveFocus()
    expect(screen.getByTestId('order-number')).toHaveTextContent('TDB-2000')
    expect(screen.getByText('Main Counter')).toBeInTheDocument()
    expect(screen.getByTestId('order-total')).toHaveTextContent('₹250')
    expect(screen.getByText('2 x Aravana')).toBeInTheDocument()

    expect(store.getState().cart.lines).toHaveLength(0)
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull()
    expect(screen.getByRole('link', { name: 'Cart' })).toBeInTheDocument() // no count any more

    // the server has the order, with the prices it knows
    expect(await orderCount()).toBe(51)
    expect((await getOrders({ pageSize: 1 })).items[0]).toMatchObject({ orderNumber: 'TDB-2000', total: 250, phone: '9876543210' })
  })

  it('creates one order when Place order is double-clicked', async () => {
    configureMockApi({ minDelayMs: 50, maxDelayMs: 50 }) // slow enough for the second click to come while the first order is sent
    const { user } = await openOrderForm()

    await user.dblClick(placeButton())

    await screen.findByRole('heading', { name: 'Your order is placed' })
    expect(createOrder).toHaveBeenCalledTimes(1)
    expect(await orderCount()).toBe(51)
  })

  it('creates one order when the form is sent twice before the first send has started', async () => {
    configureMockApi({ minDelayMs: 50, maxDelayMs: 50 })
    await openOrderForm()

    const form = placeButton().closest('form')!
    fireEvent.submit(form)
    fireEvent.submit(form)

    await screen.findByRole('heading', { name: 'Your order is placed' })
    expect(createOrder).toHaveBeenCalledTimes(1)
    expect(await orderCount()).toBe(51)
  })

  it('shows that the order is being sent, and the button does not take another tap', async () => {
    configureMockApi({ minDelayMs: 50, maxDelayMs: 50 })
    const { user } = await openOrderForm()

    await user.click(placeButton())

    const button = screen.getByRole('button', { name: 'Placing order...' })
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).toHaveFocus() // the keyboard stays on the button
    await user.click(button)
    expect(createOrder).toHaveBeenCalledTimes(1)
    await screen.findByRole('heading', { name: 'Your order is placed' })
  })

  it('does not place an order with an invalid form', async () => {
    const user = userEvent.setup()
    renderApp('/order')
    await screen.findByLabelText('Collection counter')

    await user.click(placeButton())

    expect(createOrder).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Your name')).toBeInvalid()
  })
})

describe('When placing the order fails', () => {
  it('keeps the cart and the form as they were, and a retry works', async () => {
    const { user, store, router } = await openOrderForm()
    configureMockApi({ failureRate: 1 })

    await user.click(placeButton())

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not place your order/i)
    // nothing changed
    expect(router.state.location.pathname).toBe('/order')
    expect(screen.getByLabelText('Your name')).toHaveValue('Rafsal V B')
    expect(screen.getByLabelText('Mobile number')).toHaveValue('9876543210')
    expect(screen.getByLabelText('Collection counter')).toHaveValue('sabarimala-main')
    expect(screen.getByTestId('order-total')).toHaveTextContent('₹250')
    expect(store.getState().cart.lines).toHaveLength(2)
    expect(localStorage.getItem(CART_STORAGE_KEY)).not.toBeNull()
    expect(placeButton()).not.toHaveAttribute('aria-disabled')

    configureMockApi({ failureRate: 0 }) // so the check below can read
    expect(await orderCount()).toBe(50) // no order was made
  })

  it('places the order when the same button is pressed again, with the same key', async () => {
    const { user, store } = await openOrderForm()
    configureMockApi({ failureRate: 1 })
    await user.click(placeButton())
    await screen.findByRole('alert')

    configureMockApi({ failureRate: 0 })
    await user.click(placeButton())

    expect(await screen.findByRole('heading', { name: 'Your order is placed' })).toBeInTheDocument()
    expect(store.getState().cart.lines).toHaveLength(0)
    expect(await orderCount()).toBe(51)
    // the second try is the same order, so the server can tell it from a new one
    expect(createOrder).toHaveBeenCalledTimes(2)
    expect(keyOfCall(1)).toBe(keyOfCall(0))
  })

  it('treats the order as a new one when the details were changed after the failure', async () => {
    const { user } = await openOrderForm()
    configureMockApi({ failureRate: 1 })
    await user.click(placeButton())
    await screen.findByRole('alert')

    configureMockApi({ failureRate: 0 })
    await user.clear(screen.getByLabelText('Your name'))
    await user.type(screen.getByLabelText('Your name'), 'Someone Else')
    await user.click(placeButton())

    await screen.findByRole('heading', { name: 'Your order is placed' })
    expect(keyOfCall(1)).not.toBe(keyOfCall(0))
    expect(await orderCount()).toBe(51)
  })

  it('says what is wrong when the server refuses the order, and keeps the cart', async () => {
    const { user, store } = await openOrderForm()
    vi.mocked(createOrder).mockRejectedValueOnce(new ApiError('VALIDATION', 'Aravana is not available.'))

    await user.click(placeButton())

    expect(await screen.findByRole('alert')).toHaveTextContent('Aravana is not available.')
    expect(store.getState().cart.lines).toHaveLength(2)
    expect(screen.getByLabelText('Your name')).toHaveValue('Rafsal V B')
  })

  it('takes the error away when the next try starts', async () => {
    const { user } = await openOrderForm()
    configureMockApi({ failureRate: 1 })
    await user.click(placeButton())
    await screen.findByRole('alert')

    configureMockApi({ failureRate: 0, minDelayMs: 50, maxDelayMs: 50 })
    await user.click(placeButton())

    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
    await screen.findByRole('heading', { name: 'Your order is placed' })
  })
})

describe('Confirmation page', () => {
  const order = {
    id: 'order-2001',
    orderNumber: 'TDB-2001',
    templeId: 'sabarimala',
    counterId: 'sabarimala-pampa',
    counterName: 'Pampa Counter',
    devoteeName: 'Lakshmi Devi',
    phone: '9876543210',
    collectionDate: '2026-12-30',
    lines: [{ itemId: 'sabarimala-item-5', name: 'Pal Payasam', unitPrice: 120, quantity: 2 }],
    total: 240,
    status: 'PLACED',
    createdAt: '2026-12-22T10:00:00.000Z',
  }

  it('shows the order again when the page is opened again with what the browser kept, like after a refresh', async () => {
    renderApp({ pathname: '/order/confirmed', state: { order } })

    expect(await screen.findByRole('heading', { name: 'Your order is placed' })).toBeInTheDocument()
    expect(screen.getByTestId('order-number')).toHaveTextContent('TDB-2001')
    expect(screen.getByText('Pampa Counter')).toBeInTheDocument()
    expect(screen.getByText(formatDate('2026-12-30'))).toBeInTheDocument()
    expect(screen.getByTestId('order-total')).toHaveTextContent('₹240')
    expect(screen.getByRole('link', { name: 'Order more prasadam' })).toHaveAttribute('href', '/')
  })

  it.each([
    ['opened without an order', undefined],
    ['opened with something that is not an order', { order: { orderNumber: 'TDB-1' } }],
  ])('goes to the items page when %s', async (_name, state) => {
    const { router } = renderApp({ pathname: '/order/confirmed', state })

    await screen.findByRole('heading', { name: 'Prasadam' })
    expect(router.state.location.pathname).toBe('/')
  })

  it('replaces the order form in the history, so going back does not open the form again', async () => {
    const { user, router } = await openOrderForm()
    await user.click(placeButton())
    await screen.findByRole('heading', { name: 'Your order is placed' })

    expect(router.state.location.pathname).toBe('/order/confirmed')
    expect(router.state.historyAction).toBe('REPLACE')
  })
})
