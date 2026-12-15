import { cn } from '../../lib/cn.js'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from './icons.js'

// Tones and colour pairs follow the Figma feedback and accessibility rules.
const tones = {
  error: {
    box: 'border-error/30 bg-error-bg text-error',
    Icon: CircleAlert,
    role: 'alert',
  },
  warning: {
    box: 'border-accent-amber bg-warning-bg text-warning-text',
    Icon: TriangleAlert,
    role: 'status',
  },
  success: {
    box: 'border-success/40 bg-success-bg text-success-text',
    Icon: CircleCheck,
    role: 'status',
  },
  info: {
    box: 'border-info/30 bg-info-bg text-info',
    Icon: Info,
    role: 'status',
  },
}

export default function Alert({ tone = 'info', title, children, className }) {
  const { box, Icon, role } = tones[tone]

  return (
    <div role={role} className={cn('flex gap-3 rounded-md border p-4', box, className)}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="text-label font-semibold">{title}</p>}
        <div className="text-body-sm text-ink">{children}</div>
      </div>
    </div>
  )
}
