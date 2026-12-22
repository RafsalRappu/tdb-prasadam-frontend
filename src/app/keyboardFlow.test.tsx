import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { configureMockApi, resetMockApiConfig, resetMockData } from '../api'
import { renderApp } from '../test/renderApp'

beforeEach(() => {
  resetMockData()
  configureMockApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
})
afterEach(() => {
  resetMockApiConfig()
})

type User = ReturnType<typeof userEvent.setup>

// Presses Tab until the wanted element has the focus. If the keyboard can never reach it, the test fails.
async function tabTo(user: User, target: HTMLElement, maxPresses = 60) {
  for (let presses = 0; presses < maxPresses; presses++) {
    await user.tab()
    if (document.activeElement === target) return
  }
  throw new Error(`The Tab key never reached "${target.textContent}" in ${maxPresses} presses`)
}

describe('The whole ordering flow with the keyboard only', () => {
  it('goes from the items to the confirmation with Tab, Enter and typing, and never loses the focus', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Aravana')

    // the first Tab stop is the link that skips the header
    await user.tab()
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus()

    // 1. items: search is reachable, two Aravana and one Appam are added with Enter and Space
    await tabTo(user, screen.getByLabelText('Search items'))
    await tabTo(user, screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    await tabTo(user, screen.getByRole('button', { name: 'Add Appam to cart' }))
    await user.keyboard('{Enter}')
    expect(screen.getByText('Appam added to the cart. 1 in the cart.')).toBeInTheDocument()

    // 2. cart: the bar at the bottom is a link, and the page change moves the focus to the new heading
    await tabTo(user, screen.getByRole('link', { name: 'View cart' }))
    await user.keyboard('{Enter}')
    expect(await screen.findByRole('heading', { name: /your cart/i })).toHaveFocus()
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹250')

    // the quantity can be changed and the line removed with the keyboard too
    await tabTo(user, screen.getByRole('button', { name: 'Increase quantity of Appam' }))
    await user.keyboard('{Enter}')
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹300')
    await tabTo(user, screen.getByRole('button', { name: 'Remove Appam from cart' }))
    await user.keyboard('{Enter}')
    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹200')

    // 3. order form: every field is reached in order, with its label
    await tabTo(user, screen.getByRole('link', { name: 'Continue to collection details' }))
    await user.keyboard('{Enter}')
    expect(await screen.findByRole('heading', { name: 'Your order' })).toHaveFocus()

    await tabTo(user, await screen.findByLabelText('Your name'))
    await user.keyboard('Rafsal V B')
    await user.tab()
    expect(screen.getByLabelText('Mobile number')).toHaveFocus()
    await user.keyboard('9876543210')
    await user.tab()
    const counter = screen.getByLabelText('Collection counter')
    expect(counter).toHaveFocus()
    // jsdom does not move a <select> with the arrow keys like a browser does, so the choice is made here
    await user.selectOptions(counter, 'sabarimala-main')
    await user.tab()
    expect(screen.getByLabelText('Collection date')).toHaveFocus()

    // 4. place the order with Enter, the confirmation takes the focus
    await tabTo(user, screen.getByRole('button', { name: 'Place order' }))
    await user.keyboard('{Enter}')
    const heading = await screen.findByRole('heading', { name: 'Your order is placed' })
    expect(heading).toHaveFocus()
    expect(screen.getByTestId('order-number')).toHaveTextContent('TDB-2000')

    // 5. and the way back to more prasadam is a link
    await tabTo(user, screen.getByRole('link', { name: 'Order more prasadam' }))
    await user.keyboard('{Enter}')
    expect(await screen.findByRole('heading', { name: 'Prasadam' })).toHaveFocus()
  })

  it('leaves a way out with the keyboard when the cart is empty', async () => {
    const user = userEvent.setup()
    renderApp('/order')
    // nothing in the cart yet: there is a way out with the keyboard
    await tabTo(user, await screen.findByRole('link', { name: 'Browse prasadam' }))
    await user.keyboard('{Enter}')
    expect(await screen.findByRole('heading', { name: 'Prasadam' })).toHaveFocus()
  })
})
