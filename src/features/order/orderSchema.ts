import * as yup from 'yup'
import { PHONE_PATTERN, type ISODate } from '../../api'
import { addDays, isISODate, todayISO } from '../../lib/date'

// The brief does not say how far ahead a devotee can book, so this is our choice.
export const MAX_DAYS_AHEAD = 60
export const MAX_NAME_LENGTH = 60

// Takes out spaces, dashes and a +91 / 91 / 0 in front, so "+91 98765-43210" works
export function normalizePhone(input: string): string {
  return input.replace(/[\s-]/g, '').replace(/^(?:\+91|91|0)(?=\d{10}$)/, '')
}

// `today` can be passed in for tests. Otherwise it is read on every validation,
// so a form left open past midnight still checks against the right day.
export function createOrderSchema(today?: ISODate) {
  const getToday = () => today ?? todayISO()

  return yup.object({
    devoteeName: yup
      .string()
      .trim()
      .required('Enter your name.')
      .min(2, 'Name must be at least 2 characters.')
      .max(MAX_NAME_LENGTH, `Name must be ${MAX_NAME_LENGTH} characters or fewer.`),

    phone: yup
      .string()
      .transform((value: unknown) => (typeof value === 'string' ? normalizePhone(value) : value))
      .required('Enter your mobile number.')
      .test(
        'mobile',
        'Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.',
        (value) => !value || PHONE_PATTERN.test(value),
      ),

    counterId: yup.string().required('Choose a collection counter.'),

    collectionDate: yup
      .string()
      .required('Choose a collection date.')
      .test('real-date', 'Enter a valid date.', (value) => !value || isISODate(value))
      .test(
        'not-past',
        'Collection date cannot be in the past.',
        (value) => !value || !isISODate(value) || value >= getToday(),
      )
      .test(
        'not-too-far',
        `Collection date can be at most ${MAX_DAYS_AHEAD} days from today.`,
        (value) => !value || !isISODate(value) || value <= addDays(getToday(), MAX_DAYS_AHEAD),
      ),
  })
}

export type OrderFormValues = yup.InferType<ReturnType<typeof createOrderSchema>>
export type OrderFormField = keyof OrderFormValues
