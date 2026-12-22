import { act, render, screen } from '@testing-library/react'
import { OfflineBanner } from './OfflineBanner'

const setOnline = (online: boolean) => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online)
  window.dispatchEvent(new Event(online ? 'online' : 'offline'))
}

afterEach(() => vi.restoreAllMocks())

describe('OfflineBanner', () => {
  it('appears when the connection is lost and goes away when it is back', () => {
    render(<OfflineBanner />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    act(() => setOnline(false))
    expect(screen.getByRole('status')).toHaveTextContent(/offline/i)

    act(() => setOnline(true))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
