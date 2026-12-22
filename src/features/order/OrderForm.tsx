import { useMemo, useState, type FormEvent } from 'react'
import { viewStatus } from '../../lib/queryStatus'
import { useCounters } from './queries'
import { addDays, todayISO } from '../../lib/date'
import {
  cleanOrderForm,
  MAX_DAYS_AHEAD,
  validateOrderForm,
  type OrderFormField,
  type OrderFormValues,
} from './orderSchema'
import { ErrorState, LoadingState } from '../../components/StateMessages'

interface OrderFormProps {
  templeId: string
  /** Called with clean values, only when every field is valid. */
  onSubmit: (values: OrderFormValues) => void
}

const FIELD_ORDER: OrderFormField[] = ['devoteeName', 'phone', 'counterId', 'collectionDate']
const inputClass = 'mt-1 block w-full rounded-md border bg-white px-3 py-2'

export function OrderForm({ templeId, onSubmit }: OrderFormProps) {
  const countersQuery = useCounters(templeId)
  const countersStatus = viewStatus(countersQuery)
  const counters = countersQuery.data

  const [values, setValues] = useState<OrderFormValues>({
    devoteeName: '',
    phone: '',
    counterId: '',
    collectionDate: todayISO(),
  })
  const [touched, setTouched] = useState<Partial<Record<OrderFormField, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)

  const errors = useMemo(
    () => validateOrderForm(values, { counterIds: (counters ?? []).map((c) => c.id) }),
    [values, counters],
  )
  // A message shows once the field has been left, or after the first submit.
  const errorFor = (field: OrderFormField) => (touched[field] || submitted ? errors[field] : undefined)

  const fieldProps = (field: OrderFormField) => {
    const error = errorFor(field)
    return {
      id: `order-${field}`,
      value: values[field],
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error ? `order-${field}-error` : undefined,
      onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [field]: e.target.value })),
      onBlur: () => setTouched((t) => ({ ...t, [field]: true })),
      className: `${inputClass} ${error ? 'border-red-700' : 'border-stone-400'}`,
    }
  }

  const fieldError = (field: OrderFormField) => {
    const error = errorFor(field)
    return error ? (
      <p id={`order-${field}-error`} className="mt-1 text-sm text-red-800">
        {error}
      </p>
    ) : null
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)
    const firstInvalid = FIELD_ORDER.find((field) => errors[field])
    if (firstInvalid) {
      document.getElementById(`order-${firstInvalid}`)?.focus()
      return
    }
    onSubmit(cleanOrderForm(values))
  }

  const today = todayISO()

  return (
    <form onSubmit={handleSubmit} noValidate aria-labelledby="order-form-heading" className="space-y-4">
      <h2 id="order-form-heading" className="text-lg font-semibold">
        Collection details
      </h2>

      <div>
        <label htmlFor="order-devoteeName" className="block text-sm font-medium text-stone-800">
          Your name
        </label>
        <input type="text" autoComplete="name" {...fieldProps('devoteeName')} />
        {fieldError('devoteeName')}
      </div>

      <div>
        <label htmlFor="order-phone" className="block text-sm font-medium text-stone-800">
          Mobile number
        </label>
        <input type="tel" inputMode="numeric" autoComplete="tel" placeholder="10-digit number" {...fieldProps('phone')} />
        {fieldError('phone')}
      </div>

      <div>
        <label htmlFor="order-counterId" className="block text-sm font-medium text-stone-800">
          Collection counter
        </label>
        {countersStatus === 'loading' && <LoadingState label="Loading counters…" />}
        {countersStatus === 'error' && (
          <ErrorState
            message="We could not load the collection counters. Please try again."
            onRetry={() => void countersQuery.refetch()}
          />
        )}
        {countersStatus === 'success' && counters && (
          <>
            <select {...fieldProps('counterId')}>
              <option value="">Choose a counter</option>
              {counters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {fieldError('counterId')}
          </>
        )}
      </div>

      <div>
        <label htmlFor="order-collectionDate" className="block text-sm font-medium text-stone-800">
          Collection date
        </label>
        <input type="date" min={today} max={addDays(today, MAX_DAYS_AHEAD)} {...fieldProps('collectionDate')} />
        {fieldError('collectionDate')}
      </div>

      <button
        type="submit"
        className="w-full rounded-md bg-amber-800 px-4 py-2.5 font-medium text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
      >
        Place order
      </button>
    </form>
  )
}
