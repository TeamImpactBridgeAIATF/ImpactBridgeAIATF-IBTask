import { cn } from '../../lib/cn.js'

// Text input with a persistent label, help text, and an error message linked by aria-describedby.
export default function TextField({
  id,
  label,
  required = false,
  hint,
  error,
  className,
  inputClassName,
  ...props
}) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-label font-medium text-ink">
        {label}
        {required && <span aria-hidden="true" className="text-primary-700"> *</span>}
      </label>

      <input
        id={id}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'min-h-11 w-full rounded-md border bg-surface px-3.5 py-2.5 text-body text-ink',
          'placeholder:text-ink-tertiary',
          'focus:border-line-focus focus:outline-none focus:ring-2 focus:ring-primary-100',
          'disabled:border-line-subtle disabled:bg-surface-disabled disabled:text-ink-disabled',
          error ? 'border-error' : 'border-line-strong hover:border-ink-tertiary',
          inputClassName
        )}
        {...props}
      />

      {hint && !error && (
        <p id={hintId} className="text-body-sm text-ink-secondary">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
}
