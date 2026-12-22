import { ApiError } from './types'

export interface MockApiConfig {
  /** Probability (0-1) that any call fails with a network error. */
  failureRate: number
  minDelayMs: number
  maxDelayMs: number
}

const defaults: MockApiConfig = { failureRate: 0.1, minDelayMs: 200, maxDelayMs: 1000 }

let config: MockApiConfig = { ...defaults }

/** Override the simulated network behaviour (used by tests and for demos). */
export function configureMockApi(partial: Partial<MockApiConfig>): void {
  config = { ...config, ...partial }
}

export function resetMockApiConfig(): void {
  config = { ...defaults }
}

/**
 * Runs `work` after a random delay. Sometimes it fails instead (failureRate),
 * and then `work` is not run, so a failed call never changes the data.
 * The result is copied, so callers cannot change the stored data by accident.
 */
export function simulateNetwork<T>(work: () => T): Promise<T> {
  const { minDelayMs, maxDelayMs, failureRate } = config
  const delay = minDelayMs + Math.random() * (maxDelayMs - minDelayMs)

  return new Promise<T>((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < failureRate) {
        reject(new ApiError('NETWORK', 'Network error. Please check your connection and try again.'))
        return
      }
      try {
        resolve(structuredClone(work()))
      } catch (error) {
        reject(error)
      }
    }, delay)
  })
}
