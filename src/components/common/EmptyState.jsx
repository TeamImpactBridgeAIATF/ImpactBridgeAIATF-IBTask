// A friendly message for screens with nothing to show yet, with an optional action.
export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-dashed border-line-strong bg-surface px-6 py-12 text-center">
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-700">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      )}
      <h2 className="mt-4 text-h5 text-ink">{title}</h2>
      {description && <p className="mt-1 max-w-sm text-body-sm text-ink-secondary">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
