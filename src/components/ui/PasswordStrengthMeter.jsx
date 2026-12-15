import { cn } from '../../lib/cn.js'
import { getPasswordStrength } from '../../lib/passwordStrength.js'
import { MIN_PASSWORD_LENGTH } from '../../lib/validation.js'
import { Check } from './icons.js'

// Colours follow the Figma semantic tokens: Weak uses Error, Fair uses Amber, Good uses Sage, Strong uses Success text.
const segmentColours = ['bg-error', 'bg-accent-amber', 'bg-accent-sage', 'bg-success-text']
const labelColours = ['text-error', 'text-warning-text', 'text-success-text', 'text-success-text']

export default function PasswordStrengthMeter({ password }) {
  const { level, label } = getPasswordStrength(password)
  const meetsLength = password.length >= MIN_PASSWORD_LENGTH

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-label text-ink-secondary">Password strength</span>
        {label && (
          // Announced politely so screen-reader users hear the change without losing focus.
          <span aria-live="polite" className={cn('text-label font-medium', labelColours[level - 1])}>
            {label}
          </span>
        )}
      </div>

      <div className="grid grid-cols-4 gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn('h-1.5 rounded-full', segment <= level ? segmentColours[level - 1] : 'bg-line-subtle')}
          />
        ))}
      </div>

      <p className={cn('flex items-center gap-1.5 text-body-sm', meetsLength ? 'text-success-text' : 'text-ink-secondary')}>
        {meetsLength && <Check className="h-4 w-4" aria-hidden="true" />}
        At least {MIN_PASSWORD_LENGTH} characters
      </p>
    </div>
  )
}
