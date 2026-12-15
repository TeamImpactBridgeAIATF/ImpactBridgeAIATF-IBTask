import { useState } from 'react'
import Button from '../ui/Button.jsx'
import Modal from '../ui/Modal.jsx'
import TextField from '../ui/TextField.jsx'
import { getListNameError } from '../../lib/todoValidation.js'

// Used for both creating and renaming a list. The parent mounts it when needed, so state starts fresh each time.
export default function ListFormDialog({ mode, initialName = '', onSubmit, onClose }) {
  const isRename = mode === 'rename'
  const [name, setName] = useState(initialName)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy) return

    const message = getListNameError(name)
    if (message) {
      setError(message)
      return
    }

    setBusy(true)
    try {
      await onSubmit(name.trim())
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!busy}
      title={isRename ? 'Rename list' : 'Create a new list'}
      description={
        isRename ? 'Choose a clearer name for this list.' : 'Give your list a name, such as "Launch plan" or "Groceries".'
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <TextField
          id="list-name"
          label="List name"
          required
          autoFocus
          maxLength={120}
          placeholder="Untitled list"
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            if (error) setError('')
          }}
          error={error}
        />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            {isRename ? 'Save name' : 'Create list'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
