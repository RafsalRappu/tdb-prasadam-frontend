import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { configureMockApi, resetMockApiConfig, resetMockData } from '../../api'
import { addDays, todayISO } from '../../lib/date'
import { renderWithProviders as render } from '../../test/renderApp'
import { OrderForm } from './OrderForm'

beforeEach(() => {
  resetMockData()
  configureMockApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
})
afterEach(() => {
  resetMockApiConfig()
})

describe('Order form', () => {
  const tomorrow = addDays(todayISO(), 1)

  it('shows the counters of the temple', async () => {
    render(<OrderForm templeId="sabarimala" onSubmit={vi.fn()} />)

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

  it('tells screen readers which fields are required and announces every message', async () => {
    const user = userEvent.setup()
    render(<OrderForm templeId="sabarimala" onSubmit={vi.fn()} />)
    await screen.findByLabelText('Collection counter')
    for (const label of ['Your name', 'Mobile number', 'Collection counter', 'Collection date']) {
      expect(screen.getByLabelText(label)).toBeRequired()
    }

    await user.click(screen.getByRole('button', { name: 'Place order' }))

    // the date starts on today, so three fields have a problem. Each message is an alert and is the description of its field
    const alerts = screen.getAllByRole('alert')
    expect(alerts.map((alert) => alert.textContent)).toEqual([
      'Enter your name.',
      'Enter your mobile number.',
      'Choose a collection counter.',
    ])
    expect(screen.getByLabelText('Your name')).toHaveAccessibleDescription(alerts[0].textContent!)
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

  it('shows why the last try failed, next to the button, and nothing when there was no failure', async () => {
    const first = render(<OrderForm templeId="sabarimala" onSubmit={vi.fn()} />)
    await screen.findByLabelText('Collection counter')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    first.unmount()

    render(<OrderForm templeId="sabarimala" onSubmit={vi.fn()} error="We could not place your order." />)
    await screen.findByLabelText('Collection counter')

    expect(screen.getByRole('alert')).toHaveTextContent('We could not place your order.')
    expect(screen.getByRole('button', { name: 'Place order' })).not.toHaveAttribute('aria-disabled')
  })

  it('waits while the order is sent: the button says so and a tap sends nothing', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<OrderForm templeId="sabarimala" onSubmit={onSubmit} pending />)
    await screen.findByLabelText('Collection counter')
    await user.type(screen.getByLabelText('Your name'), 'Rafsal')
    await user.type(screen.getByLabelText('Mobile number'), '9876543210')
    await user.selectOptions(screen.getByLabelText('Collection counter'), 'sabarimala-main')

    const button = screen.getByRole('button', { name: 'Placing order...' })
    expect(button).toHaveAttribute('aria-disabled', 'true')
    await user.click(button)

    expect(onSubmit).not.toHaveBeenCalled()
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
