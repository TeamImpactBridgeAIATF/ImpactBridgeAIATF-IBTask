import { cn } from '../../lib/cn.js'
import { FILTERS } from '../../lib/listStats.js'

const LABELS = { all: 'All', open: 'Open', done: 'Done' }

// Filters the item list. aria-pressed tells screen readers which filter is active.
export default function FilterTabs({ value, onChange, counts }) {
  return (
    <div role="group" aria-label="Show items" className="inline-flex flex-wrap gap-1 rounded-md border border-line-strong bg-surface p-1">
      {FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={value === filter}
          onClick={() => onChange(filter)}
          className={cn(
            'min-h-11 rounded px-3 py-1.5 text-body-sm font-medium transition-colors sm:min-h-9',
            value === filter ? 'bg-primary-50 text-primary-700' : 'text-ink-secondary hover:text-ink'
          )}
        >
          {LABELS[filter]} <span className="tabular-nums">{counts[filter]}</span>
        </button>
      ))}
    </div>
  )
}
