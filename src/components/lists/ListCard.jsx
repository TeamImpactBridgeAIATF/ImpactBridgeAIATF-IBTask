import { Link } from 'react-router'
import { ArrowRight, Pencil, Trash2 } from '../ui/icons.js'
import Button from '../ui/Button.jsx'

// One list on the dashboard: name, open and done counts, a progress bar, and rename and delete actions.
export default function ListCard({ list, canManage, onRename, onDelete }) {
  const { open = 0, done = 0, progress = 0 } = list.counts ?? {}

  return (
    <article className="flex flex-col rounded-lg border border-line bg-surface p-5 shadow-elevation-sm transition-colors hover:border-primary-200">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 truncate text-h5 text-ink" title={list.name}>
          {list.name}
        </h3>
        {!canManage && (
          <span className="shrink-0 rounded-full bg-surface-selected px-2 py-1 text-caption font-medium text-primary-700">
            Shared
          </span>
        )}
        {canManage && <div className="-mr-2 -mt-2 flex shrink-0">
          <Button variant="icon" size="icon" aria-label={`Rename ${list.name}`} onClick={() => onRename(list)}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="icon" size="icon" aria-label={`Delete ${list.name}`} onClick={() => onDelete(list)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>}
      </div>

      <p className="mt-2 text-body-sm text-ink-secondary">
        <span className="font-semibold text-ink tabular-nums">{open}</span> open, {done} done
      </p>

      <div
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${list.name} progress`}
        className="mt-4 h-1.5 overflow-hidden rounded-full bg-line-subtle"
      >
        <div className="h-full rounded-full bg-primary-500 transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <Link
        to={`/lists/${list.id}`}
        className="mt-5 inline-flex min-h-11 items-center gap-1.5 self-start text-body-sm font-medium text-link hover:underline"
      >
        Open list
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </article>
  )
}
