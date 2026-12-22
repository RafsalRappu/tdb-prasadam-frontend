import { useCallback, useEffect, useState } from 'react'

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'success'; data: T }

/**
 * Runs `load` on mount and whenever its identity changes, and exposes
 * `retry` to run it again after a failure.
 *
 * Callers must keep `load` stable (wrap it in `useCallback`) - its identity is
 * the "dependency list". Results of out-of-date calls (e.g. the user switched
 * temple while a request was in flight) are ignored.
 */
export function useAsync<T>(load: () => Promise<T>) {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    setState({ status: 'loading' })

    load().then(
      (data) => {
        if (current) setState({ status: 'success', data })
      },
      (error: unknown) => {
        if (current) setState({ status: 'error', error: error instanceof Error ? error : new Error(String(error)) })
      },
    )

    return () => {
      current = false
    }
  }, [load, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  return { state, retry }
}
