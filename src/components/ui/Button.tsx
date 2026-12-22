import type { ComponentProps } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link'
type Size = 'md' | 'sm'

const base =
  'inline-flex items-center justify-center gap-1.5 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition motion-safe:active:scale-[0.97]'

const variants: Record<Variant, string> = {
  primary: 'bg-brand-700 text-white shadow-sm hover:bg-brand-800 focus-visible:outline-brand-700',
  secondary:
    'bg-white text-stone-900 shadow-sm ring-1 ring-inset ring-stone-500 hover:bg-brand-50 focus-visible:outline-brand-700',
  ghost: 'text-stone-900 hover:bg-brand-100 focus-visible:outline-brand-700',
  danger: 'bg-red-700 text-white shadow-sm hover:bg-red-800 focus-visible:outline-red-700',
  link: 'text-red-800 underline underline-offset-2 hover:text-red-900 focus-visible:outline-red-700',
}

// both sizes are at least 44px high and wide, so they are easy to tap on a phone
const sizes: Record<Size, string> = {
  md: 'min-h-11 px-5 text-base',
  sm: 'min-h-11 min-w-11 px-3.5 text-sm',
}

interface LookOptions {
  variant?: Variant
  size?: Size
  pill?: boolean
}

/** The classes of a button, so a link can look the same as a button. */
export function buttonClass({ variant = 'primary', size = 'md', pill = false }: LookOptions = {}): string {
  const shape = pill ? 'rounded-full' : 'rounded-xl'
  return `${base} ${shape} ${variants[variant]} ${sizes[size]}`
}

// ComponentProps also has `ref`, so a parent can focus the button
interface ButtonProps extends ComponentProps<'button'>, LookOptions {}

export function Button({ variant, size, pill, type = 'button', className = '', ...props }: ButtonProps) {
  return <button type={type} className={`${buttonClass({ variant, size, pill })} ${className}`} {...props} />
}
