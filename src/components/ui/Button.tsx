import type { ComponentProps } from 'react'

type Variant = 'primary' | 'dark' | 'secondary' | 'ghost' | 'danger' | 'link'
type Size = 'md' | 'sm'

const base =
  'inline-flex items-center justify-center gap-1.5 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition motion-safe:active:scale-[0.97]'

const variants: Record<Variant, string> = {
  // gold: the one button a page wants the visitor to press
  primary: 'bg-gold-500 font-semibold text-brand-950 hover:bg-gold-400 focus-visible:outline-brand-900',
  // dark green: the actions inside a list, like Add
  dark: 'bg-brand-800 font-semibold text-white hover:bg-brand-900 focus-visible:outline-brand-800',
  secondary:
    'bg-white text-brand-950 ring-1 ring-inset ring-stone-500 hover:bg-brand-100 focus-visible:outline-brand-800',
  ghost: 'text-brand-950 hover:bg-brand-200 focus-visible:outline-brand-800',
  danger: 'bg-red-700 text-white shadow-sm hover:bg-red-800 focus-visible:outline-red-700',
  link: 'text-red-800 underline underline-offset-2 hover:text-red-900 focus-visible:outline-red-700',
}

// both sizes are at least 44px, easy to tap on a phone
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
  const shape = pill ? 'rounded-full' : 'rounded-lg'
  return `${base} ${shape} ${variants[variant]} ${sizes[size]}`
}

// ComponentProps also has `ref`, so a parent can focus the button
interface ButtonProps extends ComponentProps<'button'>, LookOptions {}

export function Button({ variant, size, pill, type = 'button', className = '', ...props }: ButtonProps) {
  return <button type={type} className={`${buttonClass({ variant, size, pill })} ${className}`} {...props} />
}
