import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { configureMockApi, resetMockApiConfig, resetMockData } from '../../api'
import App from '../../app/App'
import { renderWithProviders as render } from '../../test/renderApp'

beforeEach(() => {
  resetMockData()
  configureMockApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
})
afterEach(() => {
  resetMockApiConfig()
  vi.restoreAllMocks()
})

describe('Items list', () => {
  it('shows a loading state, then the items of the first temple with prices', async () => {
    render(<App />)

    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(await screen.findByText('Aravana')).toBeInTheDocument()
    expect(screen.getByText('₹100')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('filters by name: typing "ara" shows Aravana and hides the rest', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Aravana')

    await user.type(screen.getByLabelText('Search items'), 'ara')

    expect(screen.getByText('Aravana')).toBeInTheDocument()
    expect(screen.queryByText('Appam')).not.toBeInTheDocument()
    expect(screen.queryByText('Pal Payasam')).not.toBeInTheDocument()
  })

  it('shows an empty state when nothing matches', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Aravana')

    await user.type(screen.getByLabelText('Search items'), 'pizza')

    expect(screen.getByText(/No items match/)).toBeInTheDocument()
  })

  it('marks inactive items as not available', async () => {
    render(<App />)
    await screen.findByText('Ela Ada')

    const row = screen.getByText('Ela Ada').closest('li')!
    expect(row).toHaveTextContent('Not available today')
    expect(row).not.toHaveTextContent('₹')
  })

  it('loads the items of another temple when the temple changes', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Aravana')
    expect(screen.getByText('Vadamala')).toBeInTheDocument() // Sabarimala only

    await user.selectOptions(screen.getByLabelText('Temple'), 'ettumanoor')

    expect(await screen.findByText('Ada Pradhaman')).toBeInTheDocument()
    expect(screen.queryByText('Vadamala')).not.toBeInTheDocument()
  })

  it('shows an error with a retry button when loading fails, and recovers on retry', async () => {
    const user = userEvent.setup()
    // First call (temples) fails, later calls succeed.
    configureMockApi({ failureRate: 1 })
    render(<App />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/could not load/i)

    configureMockApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(screen.getByText('Aravana')).toBeInTheDocument())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows an error with retry when the items call fails', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByLabelText('Temple') // temples loaded

    configureMockApi({ failureRate: 1 })
    await user.selectOptions(screen.getByLabelText('Temple'), 'ettumanoor')
    expect(await screen.findByRole('alert')).toHaveTextContent(/prasadam items/i)

    configureMockApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Ada Pradhaman')).toBeInTheDocument()
  })
})
