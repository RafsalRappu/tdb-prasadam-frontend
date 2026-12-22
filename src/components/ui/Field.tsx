import type { ReactNode } from 'react'

interface ControlProps {
  id: string
  'aria-invalid'?: true
  'aria-describedby'?: string
}

interface FieldProps {
  id: string
  label: string
  error?: string
  children: (control: ControlProps) => ReactNode
}

export const inputClass = (invalid: boolean) =>
  `block min-h-11 w-full rounded-xl border bg-white px-3.5 py-2 text-base shadow-sm placeholder:text-stone-500 focus-visible:border-amber-800 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-amber-800/40 ${
    invalid ? 'border-red-700' : 'border-stone-400'
  }`

// Label + control + error message. The control gets the id and the aria
// attributes that connect it to its label and its error.
export function Field({ id, label, error, children }: FieldProps) {
  const errorId = `${id}-error`
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-stone-800">
        {label}
      </label>
      <div className="mt-1.5">
        {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? errorId : undefined })}
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-sm font-medium text-red-800">
          {error}
        </p>
      )}
    </div>
  )
}
