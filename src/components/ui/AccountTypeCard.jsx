import { useId } from 'react'
import { cn } from '../../lib/cn.js'

// A selectable card built on a native radio input, so keyboard and screen-reader behaviour comes from the browser.
// Four visual states follow the Figma account type card: default, hover, selected and focus.
export default function AccountTypeCard({ name, value, checked, onChange, title, description, Icon }) {
  const id = useId()

  return (
    <label
      htmlFor={id}
      className={cn(
        'flex min-h-11 cursor-pointer items-start gap-4 rounded-md border bg-surface p-4 transition-colors',
        'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-200',
        checked ? 'border-primary-500 bg-surface-selected' : 'border-line-strong hover:border-ink-tertiary'
      )}
    >
      <input id={id} type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />

      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700"
      >
        <Icon className="h-5 w-5" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-body font-semibold text-ink">{title}</span>
        <span className="mt-1 block text-body-sm text-ink-secondary">{description}</span>
      </span>

      <span
        aria-hidden="true"
        className={cn(
          'mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
          checked ? 'border-primary-500' : 'border-line-strong'
        )}
      >
        {checked && <span className="h-2.5 w-2.5 rounded-full bg-primary-500" />}
      </span>
    </label>
  )
}
