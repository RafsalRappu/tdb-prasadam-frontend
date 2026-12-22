import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'danger' | 'link'
type Size = 'md' | 'sm'

const base =
  'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50'

const variants: Record<Variant, string> = {
  primary: 'bg-amber-800 text-white hover:bg-amber-900 focus-visible:outline-amber-800',
  secondary: 'border border-stone-500 bg-white text-stone-900 hover:bg-stone-100 focus-visible:outline-amber-800',
  danger: 'bg-red-700 text-white hover:bg-red-800 focus-visible:outline-red-700',
  link: 'text-red-800 underline hover:text-red-900 focus-visible:outline-red-700',
}

// both sizes are at least 40px high, so they are easy to tap on a phone
const sizes: Record<Size, string> = {
  md: 'min-h-11 px-4 text-base',
  sm: 'min-h-10 min-w-10 px-3 text-sm',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

export function Button({ variant = 'primary', size = 'md', type = 'button', className = '', ...props }: ButtonProps) {
  return <button type={type} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />
}
