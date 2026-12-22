import { PHONE_PATTERN, type ISODate } from '../../api'
import { addDays, todayISO, toISODate } from '../../lib/date'

export interface OrderFormValues {
  devoteeName: string
  phone: string
  counterId: string
  collectionDate: ISODate
}

export type OrderFormField = keyof OrderFormValues
export type OrderFormErrors = Partial<Record<OrderFormField, string>>

/** How far ahead a devotee may book. The brief does not say, so this is our assumption. */
export const MAX_DAYS_AHEAD = 60
export const MAX_NAME_LENGTH = 60

/**
 * Turns what people type into 10 digits: removes spaces and dashes and an
 * optional +91 / 91 / 0 in front. Anything else is returned as is, so the
 * validation can reject it.
 */
export function normalizePhone(input: string): string {
  return input.replace(/[\s-]/g, '').replace(/^(?:\+91|91|0)(?=\d{10}$)/, '')
}

function isRealDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const [, y, m, d] = match.map(Number)
  return toISODate(new Date(y, m - 1, d)) === value
}

interface ValidationContext {
  /** Counters of the selected temple. */
  counterIds: string[]
  today?: ISODate
}

/** Returns a message for every invalid field. An empty object means the form is valid. */
export function validateOrderForm(values: OrderFormValues, context: ValidationContext): OrderFormErrors {
  const today = context.today ?? todayISO()
  const errors: OrderFormErrors = {}

  const name = values.devoteeName.trim()
  if (!name) errors.devoteeName = 'Enter your name.'
  else if (name.length < 2) errors.devoteeName = 'Name must be at least 2 characters.'
  else if (name.length > MAX_NAME_LENGTH) errors.devoteeName = `Name must be ${MAX_NAME_LENGTH} characters or fewer.`

  if (!values.phone.trim()) errors.phone = 'Enter your mobile number.'
  else if (!PHONE_PATTERN.test(normalizePhone(values.phone))) {
    errors.phone = 'Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.'
  }

  if (!values.counterId) errors.counterId = 'Choose a collection counter.'
  else if (!context.counterIds.includes(values.counterId)) {
    errors.counterId = 'Choose a collection counter of this temple.'
  }

  const date = values.collectionDate
  if (!date) errors.collectionDate = 'Choose a collection date.'
  else if (!isRealDate(date)) errors.collectionDate = 'Enter a valid date.'
  else if (date < today) errors.collectionDate = 'Collection date cannot be in the past.'
  else if (date > addDays(today, MAX_DAYS_AHEAD)) {
    errors.collectionDate = `Collection date can be at most ${MAX_DAYS_AHEAD} days from today.`
  }

  return errors
}

/** The values to send: trimmed name and 10-digit phone. Only call this when the form is valid. */
export function cleanOrderForm(values: OrderFormValues): OrderFormValues {
  return { ...values, devoteeName: values.devoteeName.trim(), phone: normalizePhone(values.phone) }
}
