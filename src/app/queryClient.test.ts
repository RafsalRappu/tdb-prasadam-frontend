import { ApiError } from '../api'
import { retryDelay, shouldRetry } from './queryClient'

describe('retry rules', () => {
  it('retries a network error twice, then gives up', () => {
    const error = new ApiError('NETWORK', 'offline')
    expect(shouldRetry(0, error)).toBe(true)
    expect(shouldRetry(1, error)).toBe(true)
    expect(shouldRetry(2, error)).toBe(false)
  })

  it('does not retry errors that would fail again', () => {
    for (const code of ['VALIDATION', 'NOT_FOUND', 'CONFLICT'] as const) {
      expect(shouldRetry(0, new ApiError(code, 'no'))).toBe(false)
    }
  })

  it('waits longer after each failure, up to 8 seconds', () => {
    expect([0, 1, 2, 3, 4, 10].map(retryDelay)).toEqual([1000, 2000, 4000, 8000, 8000, 8000])
  })
})
