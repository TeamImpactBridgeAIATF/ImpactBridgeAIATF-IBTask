import { forwardRef } from 'react'
import { cn } from '../../lib/cn.js'
import { LoaderCircle } from './icons.js'

// Variants follow the Figma button set: primary, secondary, outline, text, destructive, icon.
const variants = {
  primary: 'bg-primary-500 text-inverse hover:bg-primary-600 active:bg-primary-700',
  secondary: 'border border-line-strong bg-surface text-ink hover:bg-surface-muted',
  outline: 'border border-primary-500 bg-transparent text-primary-700 hover:bg-primary-50',
  text: 'bg-transparent text-link underline-offset-4 hover:underline',
  destructive: 'bg-error text-inverse hover:opacity-90',
  icon: 'bg-transparent text-ink-secondary hover:bg-surface-muted hover:text-ink',
}

const sizes = {
  default: 'min-h-11 px-4 py-2.5 text-body',
  small: 'min-h-11 px-3 py-2 text-body-sm',
  icon: 'h-11 w-11 p-0',
}

// Keeps every button at least 44 × 44 px, as the Figma accessibility rules require.
const Button = forwardRef(function Button(
  { variant = 'primary', size = 'default', loading = false, disabled = false, type = 'button', className, children, ...props },
  ref
) {
  const isDisabled = disabled || loading

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 rounded-md font-medium transition-colors',
        'focus:outline-none',
        variants[variant],
        sizes[size],
        'disabled:cursor-not-allowed disabled:border-transparent disabled:bg-surface-disabled disabled:text-ink-disabled disabled:hover:bg-surface-disabled',
        className
      )}
      {...props}
    >
      {loading && <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
})

export default Button
