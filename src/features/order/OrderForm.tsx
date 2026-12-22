import { yupResolver } from '@hookform/resolvers/yup'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { ErrorState } from '../../components/StateMessages'
import { Button } from '../../components/ui/Button'
import { Field, inputClass } from '../../components/ui/Field'
import { addDays, todayISO } from '../../lib/date'
import { viewStatus } from '../../lib/queryStatus'
import { createOrderSchema, MAX_DAYS_AHEAD, type OrderFormValues } from './orderSchema'
import { useCounters } from './queries'

interface OrderFormProps {
  templeId: string
  // called only when every field is valid
  onSubmit: (values: OrderFormValues) => void
  /** the order is being sent: the button waits and taps are ignored */
  pending?: boolean
  /** why the last try failed. The values stay in the form, so the devotee can press the button again */
  error?: string
}

export function OrderForm({ templeId, onSubmit, pending = false, error }: OrderFormProps) {
  const countersQuery = useCounters(templeId)
  const countersStatus = viewStatus(countersQuery)
  const counters = countersQuery.data

  const schema = useMemo(() => createOrderSchema(), [])
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OrderFormValues>({
    resolver: yupResolver(schema),
    defaultValues: { devoteeName: '', phone: '', counterId: '', collectionDate: todayISO() },
    // show a message when the field is left, then keep it up to date while typing
    mode: 'onTouched',
  })

  const today = todayISO()

  return (
    <form
      onSubmit={(event) => {
        if (pending) event.preventDefault()
        else void handleSubmit((values) => onSubmit(values))(event)
      }}
      noValidate
      aria-labelledby="order-form-heading"
      className="space-y-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200 sm:p-5"
    >
      <h2 id="order-form-heading" className="text-xl font-semibold tracking-tight">
        Collection details
      </h2>

      <Field id="order-name" label="Your name" error={errors.devoteeName?.message} required>
        {(control) => (
          <input
            {...control}
            {...register('devoteeName')}
            type="text"
            autoComplete="name"
            className={inputClass(Boolean(errors.devoteeName))}
          />
        )}
      </Field>

      <Field id="order-phone" label="Mobile number" error={errors.phone?.message} required>
        {(control) => (
          <input
            {...control}
            {...register('phone')}
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="10-digit number"
            className={inputClass(Boolean(errors.phone))}
          />
        )}
      </Field>

      {countersStatus === 'success' && counters ? (
        <Field id="order-counter" label="Collection counter" error={errors.counterId?.message} required>
          {(control) => (
            <select {...control} {...register('counterId')} className={inputClass(Boolean(errors.counterId))}>
              <option value="">Choose a counter</option>
              {counters.map((counter) => (
                <option key={counter.id} value={counter.id}>
                  {counter.name}
                </option>
              ))}
            </select>
          )}
        </Field>
      ) : (
        <div>
          <p className="block text-sm font-medium text-stone-800">Collection counter</p>
          {countersStatus === 'error' ? (
            <ErrorState
              message="We could not load the collection counters. Please try again."
              onRetry={() => void countersQuery.refetch()}
            />
          ) : (
            <div role="status" className="mt-1.5 h-11 rounded-xl bg-stone-200 motion-safe:animate-pulse">
              <span className="sr-only">Loading counters…</span>
            </div>
          )}
        </div>
      )}

      <Field id="order-date" label="Collection date" error={errors.collectionDate?.message} required>
        {(control) => (
          <input
            {...control}
            {...register('collectionDate')}
            type="date"
            min={today}
            max={addDays(today, MAX_DAYS_AHEAD)}
            className={inputClass(Boolean(errors.collectionDate))}
          />
        )}
      </Field>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-red-900 ring-1 ring-red-300">
          {error}
        </p>
      )}

      {/* aria-disabled, not disabled, so the button keeps the keyboard focus while the order is sent */}
      <Button
        type="submit"
        className="w-full text-lg aria-disabled:cursor-wait aria-disabled:opacity-60"
        aria-disabled={pending || undefined}
      >
        {pending ? 'Placing order…' : 'Place order'}
      </Button>
    </form>
  )
}
