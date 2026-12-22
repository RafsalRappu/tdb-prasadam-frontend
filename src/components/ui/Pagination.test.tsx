import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getPageItems, Pagination } from './Pagination'

describe('getPageItems', () => {
  it('shows every page when there are few', () => {
    expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('keeps first, last and the pages around the current one, with gaps', () => {
    expect(getPageItems(1, 20)).toEqual([1, 2, 'gap', 20])
    expect(getPageItems(10, 20)).toEqual([1, 'gap', 9, 10, 11, 'gap', 20])
    expect(getPageItems(20, 20)).toEqual([1, 'gap', 19, 20])
    expect(getPageItems(3, 20)).toEqual([1, 2, 3, 4, 'gap', 20])
  })
})

describe('Pagination', () => {
  it('marks the current page, disables Previous on the first page and asks for the page that was clicked', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination label="Pages" page={1} totalPages={3} onPageChange={onPageChange} />)

    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page')

    await user.click(screen.getByRole('button', { name: 'Page 3' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))

    expect(onPageChange).toHaveBeenNthCalledWith(1, 3)
    expect(onPageChange).toHaveBeenNthCalledWith(2, 2)
  })

  it('shows nothing when there is only one page', () => {
    render(<Pagination label="Pages" page={1} totalPages={1} onPageChange={vi.fn()} />)
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })
})
