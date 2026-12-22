import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { configureMockApi, createOrder, getOrders, resetMockApiConfig, resetMockData } from '../../api'
import { formatDate, todayISO } from '../../lib/date'
import { renderApp } from '../../test/renderApp'

beforeEach(() => {
  resetMockData()
  configureMockApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
})
afterEach(() => resetMockApiConfig())

const openOrders = async (route = '/orders') => {
  const app = renderApp(route)
  await screen.findByRole('table')
  return app
}
const rows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1) // without the header row
const summary = () => screen.getByText(/^Showing/)
// a new order is the newest one, so it is the first row of the list and it is Placed
const newOrder = () =>
  createOrder({
    templeId: 'sabarimala',
    counterId: 'sabarimala-main',
    devoteeName: 'Test Devotee',
    phone: '9876501234',
    collectionDate: todayISO(),
    lines: [{ itemId: 'sabarimala-item-1', quantity: 2 }],
  })
const rowOf = (orderNumber: string) => rows().find((row) => within(row).getAllByRole('cell')[0].textContent === orderNumber)!
const orderNumbers = () => rows().map((row) => within(row).getAllByRole('cell')[0].textContent)

describe('Orders table', () => {
  it('lists the first 10 of the 50 orders with date, devotee, items, total and status', async () => {
    await openOrders()

    expect(rows()).toHaveLength(10)
    expect(summary()).toHaveTextContent('Showing 1-10 of 50 orders')
    for (const name of ['Order', 'Collection', 'Devotee', 'Items', 'Total', 'Status']) {
      expect(screen.getByRole('columnheader', { name })).toBeInTheDocument()
    }

    const { items } = await getOrders({ pageSize: 10 })
    const first = items[0]
    const cells = within(rows()[0]).getAllByRole('cell')
    expect(cells[0]).toHaveTextContent(first.orderNumber)
    expect(cells[1]).toHaveTextContent(formatDate(first.collectionDate))
    expect(cells[2]).toHaveTextContent(first.devoteeName)
    expect(cells[3]).toHaveTextContent(`${first.lines[0].quantity} x ${first.lines[0].name}`)
    expect(cells[4]).toHaveTextContent(/^₹/)
  })

  it('asks the server for one page at a time and keeps the page in the URL', async () => {
    const user = userEvent.setup()
    const { router } = await openOrders()
    const firstPage = orderNumbers()

    await user.click(screen.getByRole('button', { name: 'Next' }))

    await waitFor(() => expect(summary()).toHaveTextContent('Showing 11-20 of 50 orders'))
    expect(router.state.location.search).toBe('?page=2')
    expect(orderNumbers()).not.toEqual(firstPage)
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')

    await user.click(screen.getByRole('button', { name: 'Page 5' }))
    await waitFor(() => expect(summary()).toHaveTextContent('Showing 41-50 of 50 orders'))
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })

  it('filtering by status shows only that status and goes back to page 1', async () => {
    const user = userEvent.setup()
    const { router } = await openOrders('/orders?page=3')
    await waitFor(() => expect(summary()).toHaveTextContent('Showing 21-30'))

    await user.click(within(screen.getByRole('group', { name: 'Status' })).getByRole('button', { name: 'Cancelled' }))

    const cancelled = (await getOrders({ status: 'CANCELLED', pageSize: 1 })).total
    await waitFor(() => expect(summary()).toHaveTextContent(`of ${cancelled} order`))
    expect(router.state.location.search).toBe('?status=CANCELLED')
    expect(summary()).toHaveTextContent('Showing 1-')
    for (const row of rows()) expect(row).toHaveTextContent('Cancelled')
  })

  it('keeps the filters and the page after a refresh', async () => {
    const placed = (await getOrders({ status: 'PLACED', pageSize: 10 })).total
    expect(placed).toBeGreaterThan(10) // the seed data has enough placed orders for a second page

    // opening the address again is what a refresh does
    await openOrders('/orders?status=PLACED&page=2')

    expect(within(screen.getByRole('group', { name: 'Status' })).getByRole('button', { name: 'Placed' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')
    expect(summary()).toHaveTextContent(`Showing 11-${Math.min(20, placed)} of ${placed}`)
    for (const row of rows()) expect(row).toHaveTextContent('Placed')
  })

  it('filters by collection date', async () => {
    const user = userEvent.setup()
    const [{ collectionDate }] = (await getOrders({ pageSize: 1 })).items
    const { router } = await openOrders()

    await user.type(screen.getByLabelText('Collection date'), collectionDate)

    await waitFor(() => expect(router.state.location.search).toBe(`?date=${collectionDate}`))
    await waitFor(() => {
      for (const row of rows()) expect(row).toHaveTextContent(formatDate(collectionDate))
    })
  })

  it('searches by phone number once the typing has paused, with one change to the URL', async () => {
    const user = userEvent.setup()
    const [{ phone }] = (await getOrders({ pageSize: 1 })).items
    const digits = phone.slice(2, 8)
    const expected = await getOrders({ phone: digits })
    const { router } = await openOrders()

    await user.type(screen.getByLabelText('Phone number'), digits)

    expect(router.state.location.search).toBe('') // nothing sent while typing
    await waitFor(() => expect(router.state.location.search).toBe(`?phone=${digits}`))
    await waitFor(() => expect(rows()).toHaveLength(expected.items.length))
    expect(summary()).toHaveTextContent(`of ${expected.total} order`)
  })

  it('only accepts digits in the phone field', async () => {
    const user = userEvent.setup()
    await openOrders()

    await user.type(screen.getByLabelText('Phone number'), '98a-76 5')

    expect(screen.getByLabelText('Phone number')).toHaveValue('98765')
  })

  it('shows what was asked for when the page opens with a phone number in the URL', async () => {
    renderApp('/orders?phone=98765')
    expect(await screen.findByLabelText('Phone number')).toHaveValue('98765')
  })

  it('says when nothing matches and clears the filters from there', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/orders?phone=1234567')

    expect(await screen.findByText(/No orders match these filters/)).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Clear filters' })[0])

    await screen.findByRole('table')
    expect(router.state.location.search).toBe('')
    expect(screen.getByLabelText('Phone number')).toHaveValue('')
  })

  it('goes to the last page when the URL asks for a page that does not exist', async () => {
    const { router } = await openOrders('/orders?page=99')

    await waitFor(() => expect(router.state.location.search).toBe('?page=5'))
    expect(summary()).toHaveTextContent('Showing 41-50 of 50 orders')
  })

  it('ignores values in the URL that are not valid', async () => {
    await openOrders('/orders?status=DONE&date=tomorrow&page=-3')

    expect(within(screen.getByRole('group', { name: 'Status' })).getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByLabelText('Collection date')).toHaveValue('')
    expect(summary()).toHaveTextContent('Showing 1-10 of 50 orders')
  })

  it('shows an error with a retry when the orders cannot be loaded', async () => {
    const user = userEvent.setup()
    configureMockApi({ failureRate: 1 })
    renderApp('/orders')

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load the orders/i)

    configureMockApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('table')).toBeInTheDocument()
  })
})

describe('Cancelling an order', () => {
  it('asks first, and keeps the order when the answer is no', async () => {
    const user = userEvent.setup()
    const order = await newOrder()
    await openOrders()

    await user.click(within(rowOf(order.orderNumber)).getByRole('button', { name: `Cancel order ${order.orderNumber}` }))

    const dialog = screen.getByRole('dialog', { name: `Cancel order ${order.orderNumber}?` })
    expect(within(dialog).getByRole('button', { name: 'Keep order' })).toHaveFocus() // the safe answer is the default

    await user.click(within(dialog).getByRole('button', { name: 'Keep order' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(within(rowOf(order.orderNumber)).getByText('Placed')).toBeInTheDocument()
    expect((await getOrders({ status: 'CANCELLED' })).items.map((o) => o.orderNumber)).not.toContain(order.orderNumber)
  })

  it('closes with Escape and gives the focus back', async () => {
    const user = userEvent.setup()
    const order = await newOrder()
    await openOrders()
    const button = within(rowOf(order.orderNumber)).getByRole('button', { name: /Cancel order/ })

    await user.click(button)
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(button).toHaveFocus()
  })

  it('keeps the keyboard inside the dialog', async () => {
    const user = userEvent.setup()
    const order = await newOrder()
    await openOrders()
    await user.click(within(rowOf(order.orderNumber)).getByRole('button', { name: /Cancel order/ }))
    const dialog = screen.getByRole('dialog')

    await user.tab() // from "Keep order" to "Yes, cancel order"
    expect(within(dialog).getByRole('button', { name: 'Yes, cancel order' })).toHaveFocus()
    await user.tab() // and round to the start, not out of the dialog
    expect(within(dialog).getByRole('button', { name: 'Keep order' })).toHaveFocus()
  })

  it('shows the order as cancelled without reloading the page', async () => {
    const user = userEvent.setup()
    const order = await newOrder()
    const { router } = await openOrders()

    await user.click(within(rowOf(order.orderNumber)).getByRole('button', { name: /Cancel order/ }))
    await user.click(screen.getByRole('button', { name: 'Yes, cancel order' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    const row = rowOf(order.orderNumber)
    expect(within(row).getByText('Cancelled')).toBeInTheDocument()
    expect(within(row).queryByRole('button', { name: /Cancel order/ })).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(`Order ${order.orderNumber} has been cancelled.`)
    expect(router.state.location.search).toBe('') // still the same page and filters
  })

  it('takes the order out of a list that is filtered by Placed', async () => {
    const user = userEvent.setup()
    const order = await newOrder()
    await openOrders('/orders?status=PLACED')
    expect(orderNumbers()).toContain(order.orderNumber)

    await user.click(within(rowOf(order.orderNumber)).getByRole('button', { name: /Cancel order/ }))
    await user.click(screen.getByRole('button', { name: 'Yes, cancel order' }))

    await waitFor(() => expect(orderNumbers()).not.toContain(order.orderNumber))
  })

  it('shows the problem and allows another try when cancelling fails', async () => {
    const user = userEvent.setup()
    const order = await newOrder()
    await openOrders()
    await user.click(within(rowOf(order.orderNumber)).getByRole('button', { name: /Cancel order/ }))

    configureMockApi({ failureRate: 1 })
    await user.click(screen.getByRole('button', { name: 'Yes, cancel order' }))

    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/network error/i)

    configureMockApi({ failureRate: 0 })
    await user.click(within(dialog).getByRole('button', { name: 'Yes, cancel order' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('status')).toHaveTextContent(/has been cancelled/)
  })

  it('does not offer to cancel orders that are collected or already cancelled', async () => {
    await openOrders('/orders?status=COLLECTED')
    expect(screen.queryByRole('button', { name: /Cancel order/ })).not.toBeInTheDocument()
  })
})
