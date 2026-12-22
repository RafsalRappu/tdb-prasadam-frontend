import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { configureMockApi, resetMockApiConfig, resetMockData } from '../../api'
import { renderApp } from '../../test/renderApp'

beforeEach(() => {
  resetMockData()
  configureMockApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
})
afterEach(() => {
  resetMockApiConfig()
  vi.restoreAllMocks()
})

const rows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1) // without the header row
// the first letter in a circle is only decoration, so read the name itself
const names = () => rows().map((row) => within(row).getByRole('rowheader').querySelector('p')!.textContent)
const summary = () => screen.getByText(/^Showing/)

describe('Items table', () => {
  it('shows a loading state, then the first page of the first temple with prices', async () => {
    renderApp()

    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(await screen.findByText('Aravana')).toBeInTheDocument()
    expect(screen.getByText('₹100')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    for (const name of ['Item', 'Price']) {
      expect(screen.getByRole('columnheader', { name })).toBeInTheDocument()
    }
    expect(rows()).toHaveLength(5)
    expect(summary()).toHaveTextContent('Showing 1–5 of 9 items')
  })

  it('filters by name: typing "ara" shows Aravana and hides the rest', async () => {
    const user = userEvent.setup()
    const { router } = renderApp()
    await screen.findByText('Aravana')

    await user.type(screen.getByLabelText('Search items'), 'ara')

    await waitFor(() => expect(screen.queryByText('Appam')).not.toBeInTheDocument())
    expect(names()).toEqual(['Aravana'])
    expect(screen.queryByText('Pal Payasam')).not.toBeInTheDocument()
    expect(router.state.location.search).toBe('?q=ara')
  })

  it('shows an empty state when nothing matches', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Aravana')

    await user.type(screen.getByLabelText('Search items'), 'pizza')

    expect(await screen.findByText(/No items match “pizza”/)).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('marks inactive items as not available, at the end of the list, without a price or Add button', async () => {
    renderApp('/?page=2')
    await screen.findByText('Ela Ada')

    const row = screen.getByText('Ela Ada').closest('tr')!
    expect(row).toHaveTextContent('Not available today')
    expect(row).not.toHaveTextContent('₹')
    expect(within(row).queryByRole('button')).not.toBeInTheDocument()
    expect(names().at(-1)).toBe('Ela Ada')
  })

  it('tells screen readers what was added to the cart, and when no more can be added', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      'tdb-prasadam-cart-v1',
      JSON.stringify({
        templeId: 'sabarimala',
        lines: [{ itemId: 'sabarimala-item-2', name: 'Appam', unitPrice: 50, quantity: 20 }],
      }),
    )
    renderApp()
    await screen.findByText('Aravana')

    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    const added = screen.getByText('Aravana added to the cart. 1 in the cart.')
    expect(added).toHaveAttribute('aria-live', 'polite')

    await user.click(screen.getByRole('button', { name: 'Add Appam to cart' }))
    expect(screen.getByText('Appam: you can order at most 20.')).toBeInTheDocument()
  })

  it('loads the items of another temple when the temple changes', async () => {
    const user = userEvent.setup()
    const { router } = renderApp()
    await screen.findByText('Aravana')
    expect(screen.getByText('Adirasam')).toBeInTheDocument() // Sabarimala only

    await user.selectOptions(screen.getByLabelText('Temple'), 'ettumanoor')

    expect(await screen.findByText('Ada Pradhaman')).toBeInTheDocument()
    expect(screen.queryByText('Adirasam')).not.toBeInTheDocument()
    expect(router.state.location.search).toBe('?temple=ettumanoor')
  })
})

describe('Pages of items', () => {
  it('asks the server for one page at a time and keeps the page in the URL', async () => {
    const user = userEvent.setup()
    const { router } = renderApp()
    await screen.findByText('Aravana')
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Next' }))

    expect(await screen.findByText('Ney Payasam')).toBeInTheDocument()
    expect(screen.queryByText('Aravana')).not.toBeInTheDocument()
    expect(names()).toHaveLength(4)
    expect(summary()).toHaveTextContent('Showing 6–9 of 9 items')
    expect(router.state.location.search).toBe('?page=2')
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Previous' }))
    expect(await screen.findByText('Aravana')).toBeInTheDocument()
    expect(router.state.location.search).toBe('')
  })

  it('opens on the page in the address, like after a refresh', async () => {
    renderApp('/?page=2')

    expect(await screen.findByText('Ney Payasam')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')
  })

  it('goes back to the first page when the search changes', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/?page=2')
    await screen.findByText('Ney Payasam')

    await user.type(screen.getByLabelText('Search items'), 'payasam')

    await waitFor(() => expect(names()).toEqual(['Pal Payasam', 'Ney Payasam']))
    expect(router.state.location.search).toBe('?q=payasam')
  })

  it('follows the server when the page in the address is too high', async () => {
    const { router } = renderApp('/?page=99')

    expect(await screen.findByText('Ney Payasam')).toBeInTheDocument()
    await waitFor(() => expect(router.state.location.search).toBe('?page=2'))
  })

  it('ignores a temple or page in the address that makes no sense', async () => {
    renderApp('/?temple=nowhere&page=-3')

    expect(await screen.findByText('Aravana')).toBeInTheDocument()
    expect(screen.getByLabelText('Temple')).toHaveValue('sabarimala')
    expect(summary()).toHaveTextContent('Showing 1–5 of 9 items')
  })

  it('shows the search from the address in the search box', async () => {
    renderApp('/?q=ney')

    expect(await screen.findByText('Ney Payasam')).toBeInTheDocument()
    expect(screen.getByLabelText('Search items')).toHaveValue('ney')
    expect(names()).toEqual(['Ney Payasam'])
  })
})

describe('When loading fails', () => {
  it('shows an error with a retry button when the temples fail, and recovers on retry', async () => {
    const user = userEvent.setup()
    configureMockApi({ failureRate: 1 })
    renderApp()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/could not load/i)

    configureMockApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(screen.getByText('Aravana')).toBeInTheDocument())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows an error with retry when the items call fails', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByLabelText('Temple') // temples loaded

    configureMockApi({ failureRate: 1 })
    await user.selectOptions(screen.getByLabelText('Temple'), 'ettumanoor')
    expect(await screen.findByRole('alert')).toHaveTextContent(/prasadam items/i)

    configureMockApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Ada Pradhaman')).toBeInTheDocument()
  })
})
