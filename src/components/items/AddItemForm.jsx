import { useState } from 'react'
import Button from '../ui/Button.jsx'
import TextField from '../ui/TextField.jsx'
import { Plus } from '../ui/icons.js'
import { getItemTextError } from '../../lib/todoValidation.js'

// Adds one item to the current list. The field clears only after the item is saved.
export default function AddItemForm({ onAdd }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy) return

    const message = getItemTextError(text)
    if (message) {
      setError(message)
      document.getElementById('new-item')?.focus()
      return
    }

    setBusy(true)
    try {
      await onAdd(text.trim())
      setText('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="min-w-0 flex-1">
        <TextField
          id="new-item"
          label="What do you need to do?"
          maxLength={500}
          placeholder="For example: Buy milk"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            if (error) setError('')
          }}
          error={error}
        />
      </div>
      <Button type="submit" loading={busy} className="sm:mt-7">
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add item
      </Button>
    </form>
  )
}
