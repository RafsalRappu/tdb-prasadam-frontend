import type { Rupees } from '../api/types'

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** `1250` -> `₹1,250` (Indian digit grouping, no paise as prices are whole rupees). */
export function formatINR(amount: Rupees): string {
  return inr.format(amount)
}
