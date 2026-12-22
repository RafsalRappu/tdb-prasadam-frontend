import { Link, type LinkProps } from 'react-router-dom'
import { buttonClass } from './Button'

interface LinkButtonProps extends LinkProps {
  variant?: 'primary' | 'dark' | 'secondary'
  size?: 'md' | 'sm'
}

// A link to another page that looks like a button
export function LinkButton({ variant, size, className = '', ...props }: LinkButtonProps) {
  return <Link className={`${buttonClass({ variant, size })} ${className}`} {...props} />
}
