import { useState } from 'react'
import Button from '../ui/Button.jsx'
import { Pencil, Trash2 } from '../ui/icons.js'
import { cn } from '../../lib/cn.js'
import { getItemTextError } from '../../lib/todoValidation.js'
import { formatDueDate, isOverdue } from '../../lib/dueDates.js'

// One item. Completed items are struck through and use a muted background, so they look different from open items.
export default function ItemRow({
  item,
  onToggle,
  onSave,
  onDelete,
  canEdit = true,
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false,
  onDragStart,
  onDragOver,
  onDrop,
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(item.text)
  const [dueDate, setDueDate] = useState(item.dueDate ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function startEdit() {
    setDraft(item.text)
    setDueDate(item.dueDate ?? '')
    setError('')
    setEditing(true)
  }

  function cancel() {
    setEditing(false)
    setError('')
  }

  async function save() {
    const message = getItemTextError(draft)
    if (message) {
      setError(message)
      return
    }
    const next = draft.trim()
    if (next === item.text && dueDate === (item.dueDate ?? '')) {
      cancel()
      return
    }
    setSaving(true)
    try {
      await onSave(item.id, { text: next, dueDate })
      setEditing(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      save()
    }
    if (event.key === 'Escape') cancel()
  }

  return (
    <li
      draggable={canEdit && !editing}
      onDragStart={(event) => onDragStart?.(event, item)}
      onDragOver={(event) => onDragOver?.(event)}
      onDrop={(event) => onDrop?.(event, item)}
      className={cn(
        'flex items-start gap-3 rounded-md border px-4 py-3',
        item.isDone
          ? 'border-line-subtle bg-surface-muted'
          : isOverdue(item.dueDate)
            ? 'border-error bg-error-bg'
            : 'border-line bg-surface'
      )}
    >
      {canEdit && <input
        type="checkbox"
        checked={item.isDone}
        onChange={() => onToggle(item)}
        aria-label={item.isDone ? `Mark "${item.text}" as not done` : `Mark "${item.text}" as done`}
        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-line-strong accent-primary-500 focus:ring-2 focus:ring-primary-100"
      />}

      <div className="min-w-0 flex-1">
        {editing ? (
          <>
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_10rem]">
              <input
                autoFocus
                aria-label="Item text"
                aria-invalid={error ? true : undefined}
                value={draft}
                maxLength={500}
                onChange={(event) => {
                  setDraft(event.target.value)
                  if (error) setError('')
                }}
                onKeyDown={handleKeyDown}
                className="min-h-11 w-full rounded-md border border-line-strong bg-surface px-3 text-body text-ink focus:border-line-focus focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
              <input
                type="date"
                aria-label={`Due date for "${item.text}"`}
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="min-h-11 w-full rounded-md border border-line-strong bg-surface px-3 text-body-sm text-ink"
              />
            </div>
            {error && (
              <p role="alert" className="mt-1 text-body-sm text-error">
                {error}
              </p>
            )}
            <div className="mt-2 flex gap-2">
              <Button size="small" onClick={save} loading={saving}>
                Save
              </Button>
              <Button size="small" variant="secondary" onClick={cancel} disabled={saving}>
                Cancel
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className={cn('break-words text-body', item.isDone ? 'text-ink-secondary line-through' : 'text-ink')}>
              {item.text}
            </p>
            {item.dueDate && (
              <p className={cn('mt-1 text-caption', isOverdue(item.dueDate) ? 'font-semibold text-error' : 'text-ink-secondary')}>
                {isOverdue(item.dueDate) ? 'Overdue · ' : 'Due · '}
                {formatDueDate(item.dueDate)}
              </p>
            )}
          </>
        )}
      </div>

      {!editing && canEdit && (
        <div className="flex shrink-0 gap-1">
          <Button variant="icon" size="icon" aria-label={`Move "${item.text}" up`} disabled={!canMoveUp} onClick={() => onMoveUp?.(item)}>
            <span aria-hidden="true">↑</span>
          </Button>
          <Button variant="icon" size="icon" aria-label={`Move "${item.text}" down`} disabled={!canMoveDown} onClick={() => onMoveDown?.(item)}>
            <span aria-hidden="true">↓</span>
          </Button>
          <Button variant="icon" size="icon" aria-label={`Edit "${item.text}"`} onClick={startEdit}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="icon" size="icon" aria-label={`Delete "${item.text}"`} onClick={() => onDelete(item)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      )}
    </li>
  )
}
