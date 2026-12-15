import { useId } from 'react'
import { cn } from '../../lib/cn.js'

// Whole row is the label, so the tap target is at least 44 px high.
export default function Checkbox({ checked, onChange, label, error, className, ...props }) {
  const id = useId()
  const errorId = error ? `${id}-error` : undefined

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-line-strong accent-primary-500 focus:ring-2 focus:ring-primary-100"
          {...props}
        />
        <span className="text-body-sm text-ink">{label}</span>
      </label>
      {error && (
        <p id={errorId} role="alert" className="pl-8 text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
}
