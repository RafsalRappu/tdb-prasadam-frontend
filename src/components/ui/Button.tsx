import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link'
type Size = 'md' | 'sm'

const base =
  'inline-flex items-center justify-center gap-1.5 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition motion-safe:active:scale-[0.97]'

const variants: Record<Variant, string> = {
  primary: 'bg-amber-800 text-white shadow-sm hover:bg-amber-900 focus-visible:outline-amber-800',
  secondary:
    'bg-white text-stone-900 shadow-sm ring-1 ring-inset ring-stone-400 hover:bg-stone-50 focus-visible:outline-amber-800',
  ghost: 'text-stone-900 hover:bg-stone-100 focus-visible:outline-amber-800',
  danger: 'bg-red-700 text-white shadow-sm hover:bg-red-800 focus-visible:outline-red-700',
  link: 'text-red-800 underline underline-offset-2 hover:text-red-900 focus-visible:outline-red-700',
}

// both sizes are at least 40px high, so they are easy to tap on a phone
const sizes: Record<Size, string> = {
  md: 'min-h-11 px-5 text-base',
  sm: 'min-h-10 min-w-10 px-3.5 text-sm',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  pill?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  pill = false,
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  const shape = pill ? 'rounded-full' : 'rounded-xl'
  return <button type={type} className={`${base} ${shape} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />
}
