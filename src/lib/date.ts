import type { ISODate } from '../api/types'

const pad = (n: number) => String(n).padStart(2, '0')

/** Formats a Date using the *local* calendar day (not UTC) as `YYYY-MM-DD`. */
export function toISODate(date: Date): ISODate {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Today's date in the user's local time zone. */
export function todayISO(now: Date = new Date()): ISODate {
  return toISODate(now)
}

// true for a real calendar day written as YYYY-MM-DD (so not 2026-02-30)
export function isISODate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const [, y, m, d] = match.map(Number)
  return toISODate(new Date(y, m - 1, d)) === value
}

export function addDays(date: ISODate, days: number): ISODate {
  const [y, m, d] = date.split('-').map(Number)
  return toISODate(new Date(y, m - 1, d + days))
}

/** e.g. `Mon, 22 Dec 2026` */
export function formatDate(date: ISODate): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(y, m - 1, d))
}
