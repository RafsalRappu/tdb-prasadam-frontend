interface IconProps {
  className?: string
}

const svgProps = {
  'aria-hidden': true,
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

export function SearchIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg {...svgProps} className={className}>
      <circle cx="9" cy="9" r="5.5" />
      <path d="m13.5 13.5 3.5 3.5" />
    </svg>
  )
}

export function PlusIcon({ className = 'size-4' }: IconProps) {
  return (
    <svg {...svgProps} className={className}>
      <path d="M10 4v12M4 10h12" />
    </svg>
  )
}

export function CartIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg {...svgProps} className={className}>
      <path d="M2.5 3.5h2l1.8 8.2a1 1 0 0 0 1 .8h6.4a1 1 0 0 0 1-.8l1.1-5.7H5.2" />
      <circle cx="8" cy="16" r="1" />
      <circle cx="14" cy="16" r="1" />
    </svg>
  )
}
