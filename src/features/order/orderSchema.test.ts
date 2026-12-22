import { ValidationError } from 'yup'
import { addDays } from '../../lib/date'
import { createOrderSchema, MAX_DAYS_AHEAD, normalizePhone, type OrderFormValues } from './orderSchema'

const today = '2026-12-22'
const schema = createOrderSchema(today)
const valid: OrderFormValues = {
  devoteeName: 'Rafsal V B',
  phone: '9876543210',
  counterId: 'c1',
  collectionDate: today,
}

// first message of every invalid field, like the form shows them
async function check(changes: Partial<OrderFormValues> = {}) {
  try {
    await schema.validate({ ...valid, ...changes }, { abortEarly: false })
    return {}
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error
    const messages: Record<string, string> = {}
    for (const inner of error.inner) messages[inner.path ?? ''] ??= inner.message
    return messages
  }
}

describe('order form schema', () => {
  it('accepts a valid form, and today as the collection date', async () => {
    expect(await check()).toEqual({})
  })

  it('requires a name of 2 to 60 characters, ignoring surrounding spaces', async () => {
    expect((await check({ devoteeName: '   ' })).devoteeName).toMatch(/enter your name/i)
    expect((await check({ devoteeName: ' A ' })).devoteeName).toMatch(/at least 2/i)
    expect((await check({ devoteeName: 'x'.repeat(61) })).devoteeName).toMatch(/60/)
    expect((await check({ devoteeName: 'x'.repeat(60) })).devoteeName).toBeUndefined()
  })

  it.each(['12345', '5876543210', '98765432101', 'abcdefghij', '98765 4321'])(
    'rejects the phone number "%s"',
    async (phone) => {
      expect((await check({ phone })).phone).toBeDefined()
    },
  )

  it('requires a phone number', async () => {
    expect((await check({ phone: '' })).phone).toMatch(/enter your mobile/i)
  })

  it.each(['98765 43210', '98765-43210', '+91 98765 43210', '919876543210', '09876543210'])(
    'accepts the phone number "%s"',
    async (phone) => {
      expect((await check({ phone })).phone).toBeUndefined()
    },
  )

  it('sends a cleaned up name and phone number', () => {
    expect(schema.cast({ ...valid, devoteeName: '  Rafsal ', phone: '+91 98765-43210' })).toEqual({
      ...valid,
      devoteeName: 'Rafsal',
    })
  })

  it('does not cut a 10-digit number that starts with 91', () => {
    expect(normalizePhone('9123456789')).toBe('9123456789')
  })

  it('requires a counter', async () => {
    expect((await check({ counterId: '' })).counterId).toMatch(/choose a collection counter/i)
  })

  describe('collection date', () => {
    it('rejects a date in the past, including yesterday', async () => {
      expect((await check({ collectionDate: addDays(today, -1) })).collectionDate).toMatch(/past/i)
      expect((await check({ collectionDate: '2020-01-01' })).collectionDate).toMatch(/past/i)
    })

    it('is required and must be a real date', async () => {
      expect((await check({ collectionDate: '' })).collectionDate).toMatch(/choose a collection date/i)
      expect((await check({ collectionDate: '2026-02-30' })).collectionDate).toMatch(/valid date/i)
      expect((await check({ collectionDate: '22/12/2026' })).collectionDate).toMatch(/valid date/i)
    })

    it(`can be at most ${MAX_DAYS_AHEAD} days ahead`, async () => {
      expect((await check({ collectionDate: addDays(today, MAX_DAYS_AHEAD) })).collectionDate).toBeUndefined()
      expect((await check({ collectionDate: addDays(today, MAX_DAYS_AHEAD + 1) })).collectionDate).toMatch(/at most/i)
    })
  })

  it('reports every invalid field at once', async () => {
    const errors = await check({ devoteeName: '', phone: '1', counterId: '', collectionDate: '2020-01-01' })
    expect(Object.keys(errors).sort()).toEqual(['collectionDate', 'counterId', 'devoteeName', 'phone'])
  })
})
