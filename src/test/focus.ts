import { screen, waitFor, type ByRoleOptions } from '@testing-library/react'

// After a page change the heading shows first and the focus moves to it a moment later,
// so the test waits for the focus.
export async function expectFocusOnHeading(options: ByRoleOptions) {
  const heading = await screen.findByRole('heading', options)
  await waitFor(() => expect(heading).toHaveFocus())
}
