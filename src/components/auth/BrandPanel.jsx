import Logo from '../ui/Logo.jsx'
import { Check } from '../ui/icons.js'
import { cn } from '../../lib/cn.js'
import { useTheme } from '../../hooks/useTheme.js'

// Desktop-only brand panel, following the Figma login frame.
// The "Today's focus" card is an illustration. It is static, carries no real data, and is hidden from assistive technology.
const focusItems = [
  { label: "Review the week's priorities", done: true },
  { label: "Plan tomorrow's tasks", done: false },
  { label: 'Update reading list', done: false },
]

export default function BrandPanel() {
  const { theme } = useTheme()
  const lightBackground = theme === 'dark'

  return (
    <div className={cn(
      'hidden w-1/3 flex-col justify-between bg-ink px-12 py-12 lg:flex',
      lightBackground ? 'text-[#263238]' : 'text-inverse'
    )}>
      <div>
        <Logo variant={lightBackground ? 'light' : 'dark'} width={176} />
        <p className={cn(
          'mt-16 text-caption font-semibold uppercase tracking-wider',
          lightBackground ? 'text-primary-700' : 'text-primary-300'
        )}>
          01 / The productivity workspace
        </p>
        <h2 className={cn(
          'mt-4 font-display text-display-md font-bold',
          lightBackground ? 'text-[#263238]' : 'text-inverse'
        )}>
          Organize your tasks.
          <br />
          Simplify your day.
        </h2>
        <p className={cn(
          'mt-6 max-w-sm text-body',
          lightBackground ? 'text-[#263238]/80' : 'text-inverse/80'
        )}>
          Make a little room for what matters. Keep your lists, priorities and progress in one place.
        </p>
      </div>

      <div aria-hidden="true" className="max-w-xs rounded-xl bg-canvas p-5 text-ink shadow-elevation-md">
        <div className="flex items-center justify-between">
          <p className="text-body font-semibold">Today’s focus</p>
          <span className="rounded-full bg-accent-amber/40 px-2.5 py-0.5 text-caption font-semibold text-warning-text">
            2 OPEN
          </span>
        </div>
        <ul className="mt-4 space-y-2">
          {focusItems.map((item) => (
            <li key={item.label} className="flex items-center gap-3 rounded-md bg-surface px-3 py-2.5 text-body-sm">
              <span
                className={cn(
                  'flex h-5 w-5 shrink-0 items-center justify-center rounded border',
                  item.done ? 'border-success-text bg-success-text text-inverse' : 'border-line-strong bg-surface'
                )}
              >
                {item.done && <Check className="h-3.5 w-3.5" />}
              </span>
              <span className={item.done ? 'text-ink-secondary line-through' : 'text-ink'}>{item.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className={cn(
        'flex items-center gap-3 text-caption',
        lightBackground ? 'text-[#263238]/70' : 'text-inverse/70'
      )}>
        <span aria-hidden="true" className="h-px w-8 bg-primary-500" />
        A productivity app by ImpactBridge
      </p>
    </div>
  )
}
