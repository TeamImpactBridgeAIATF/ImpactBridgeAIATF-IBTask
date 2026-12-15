import { useState } from 'react'
import Button from '../ui/Button.jsx'
import { Pencil, Trash2 } from '../ui/icons.js'
import { cn } from '../../lib/cn.js'
import { getItemTextError } from '../../lib/todoValidation.js'

// One item. Completed items are struck through and use a muted background, so they look different from open items.
export default function ItemRow({ item, onToggle, onSave, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(item.text)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function startEdit() {
    setDraft(item.text)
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
    if (next === item.text) {
      cancel()
      return
    }
    setSaving(true)
    try {
      await onSave(item.id, next)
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
      className={cn(
        'flex items-start gap-3 rounded-md border px-4 py-3',
        item.isDone ? 'border-line-subtle bg-surface-muted' : 'border-line bg-surface'
      )}
    >
      <input
        type="checkbox"
        checked={item.isDone}
        onChange={() => onToggle(item)}
        aria-label={item.isDone ? `Mark "${item.text}" as not done` : `Mark "${item.text}" as done`}
        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-line-strong accent-primary-500 focus:ring-2 focus:ring-primary-100"
      />

      <div className="min-w-0 flex-1">
        {editing ? (
          <>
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
          <p className={cn('break-words text-body', item.isDone ? 'text-ink-secondary line-through' : 'text-ink')}>
            {item.text}
          </p>
        )}
      </div>

      {!editing && (
        <div className="flex shrink-0 gap-1">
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
