import { useState } from 'react'
import { cn } from '../../lib/cn.js'
import { Eye, EyeOff } from './icons.js'
import PasswordStrengthMeter from './PasswordStrengthMeter.jsx'

// Password input with a show/hide toggle. The toggle is a real button with a text label,
// and it meets the 44 × 44 px target size.
export default function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  required = false,
  showStrength = false,
  autoComplete,
  placeholder,
  minLength,
  className,
}) {
  const [visible, setVisible] = useState(false)
  const errorId = error ? `${id}-error` : undefined
  const hintId = hint && !error && !showStrength ? `${id}-hint` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-label font-medium text-ink">
        {label}
        {required && <span aria-hidden="true" className="text-primary-700"> *</span>}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder={placeholder}
          minLength={minLength}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'min-h-11 w-full rounded-md border bg-surface py-2.5 pl-3.5 pr-12 text-body text-ink',
            'placeholder:text-ink-tertiary',
            'focus:border-line-focus focus:outline-none focus:ring-2 focus:ring-primary-100',
            'disabled:border-line-subtle disabled:bg-surface-disabled disabled:text-ink-disabled',
            error ? 'border-error' : 'border-line-strong hover:border-ink-tertiary'
          )}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-ink-secondary hover:text-ink focus:outline-none"
        >
          {visible ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {showStrength && <PasswordStrengthMeter password={value} />}

      {hint && !error && !showStrength && (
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
