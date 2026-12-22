import type { ReactNode } from 'react'

interface ControlProps {
  id: string
  'aria-invalid'?: true
  'aria-required'?: true
  'aria-describedby'?: string
}

interface FieldProps {
  id: string
  label: string
  error?: string
  /** the form cannot be sent without it. Said to screen readers, the form shows the message */
  required?: boolean
  children: (control: ControlProps) => ReactNode
}

export const inputClass = (invalid: boolean) =>
  `block min-h-11 w-full rounded-xl border bg-white px-3.5 py-2 text-base shadow-sm placeholder:text-stone-500 focus-visible:border-brand-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand-700/40 ${
    invalid ? 'border-red-700' : 'border-stone-500'
  }`

// Label + control + error message. The control gets the id and the aria
// attributes that connect it to its label and its error.
export function Field({ id, label, error, required, children }: FieldProps) {
  const errorId = `${id}-error`
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-stone-800">
        {label}
      </label>
      <div className="mt-1.5">
        {children({
          id,
          'aria-invalid': error ? true : undefined,
          'aria-required': required ? true : undefined,
          'aria-describedby': error ? errorId : undefined,
        })}
      </div>
      {error && (
        // role="alert": a message that shows up when the devotee leaves a field is read out at once
        <p id={errorId} role="alert" className="mt-1.5 text-sm font-medium text-red-800">
          {error}
        </p>
      )}
    </div>
  )
}
