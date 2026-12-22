import { cleanOrderForm, MAX_DAYS_AHEAD, normalizePhone, validateOrderForm, type OrderFormValues } from './orderSchema'
import { addDays } from '../../lib/date'

const today = '2026-12-22'
const valid: OrderFormValues = {
  devoteeName: 'Rafsal V B',
  phone: '9876543210',
  counterId: 'c1',
  collectionDate: today,
}
const check = (changes: Partial<OrderFormValues> = {}) =>
  validateOrderForm({ ...valid, ...changes }, { counterIds: ['c1', 'c2'], today })

describe('validateOrderForm', () => {
  it('accepts a valid form, and today as the collection date', () => {
    expect(check()).toEqual({})
  })

  it('requires a name of 2 to 60 characters, ignoring surrounding spaces', () => {
    expect(check({ devoteeName: '   ' }).devoteeName).toMatch(/enter your name/i)
    expect(check({ devoteeName: ' A ' }).devoteeName).toMatch(/at least 2/i)
    expect(check({ devoteeName: 'x'.repeat(61) }).devoteeName).toMatch(/60/)
    expect(check({ devoteeName: 'x'.repeat(60) }).devoteeName).toBeUndefined()
  })

  it.each(['12345', '5876543210', '98765432101', 'abcdefghij', '98765 4321'])('rejects the phone number "%s"', (phone) => {
    expect(check({ phone }).phone).toBeDefined()
  })

  it('requires a phone number', () => {
    expect(check({ phone: '' }).phone).toMatch(/enter your mobile/i)
  })

  it.each(['98765 43210', '98765-43210', '+91 98765 43210', '919876543210', '09876543210'])(
    'accepts the phone number "%s"',
    (phone) => {
      expect(check({ phone }).phone).toBeUndefined()
    },
  )

  it('requires a counter that belongs to the temple', () => {
    expect(check({ counterId: '' }).counterId).toMatch(/choose a collection counter/i)
    expect(check({ counterId: 'other-temple-counter' }).counterId).toMatch(/of this temple/i)
  })

  describe('collection date', () => {
    it('rejects a date in the past, including yesterday', () => {
      expect(check({ collectionDate: addDays(today, -1) }).collectionDate).toMatch(/past/i)
      expect(check({ collectionDate: '2020-01-01' }).collectionDate).toMatch(/past/i)
    })

    it('is required and must be a real date', () => {
      expect(check({ collectionDate: '' }).collectionDate).toMatch(/choose a collection date/i)
      expect(check({ collectionDate: '2026-02-30' }).collectionDate).toMatch(/valid date/i)
      expect(check({ collectionDate: '22/12/2026' }).collectionDate).toMatch(/valid date/i)
    })

    it(`can be at most ${MAX_DAYS_AHEAD} days ahead`, () => {
      expect(check({ collectionDate: addDays(today, MAX_DAYS_AHEAD) }).collectionDate).toBeUndefined()
      expect(check({ collectionDate: addDays(today, MAX_DAYS_AHEAD + 1) }).collectionDate).toMatch(/at most/i)
    })
  })

  it('reports every invalid field at once', () => {
    const errors = check({ devoteeName: '', phone: '1', counterId: '', collectionDate: '2020-01-01' })
    expect(Object.keys(errors).sort()).toEqual(['collectionDate', 'counterId', 'devoteeName', 'phone'])
  })
})

describe('cleanOrderForm / normalizePhone', () => {
  it('sends a trimmed name and a 10-digit phone', () => {
    expect(cleanOrderForm({ ...valid, devoteeName: '  Rafsal ', phone: '+91 98765-43210' })).toEqual({
      ...valid,
      devoteeName: 'Rafsal',
    })
  })

  it('does not cut a 10-digit number that happens to start with 91', () => {
    expect(normalizePhone('9123456789')).toBe('9123456789')
  })
})
