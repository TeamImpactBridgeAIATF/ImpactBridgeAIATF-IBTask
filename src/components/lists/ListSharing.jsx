import { useEffect, useState } from 'react'
import Button from '../ui/Button.jsx'
import Checkbox from '../ui/Checkbox.jsx'
import TextField from '../ui/TextField.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { getEmailError } from '../../lib/validation.js'
import { todoService } from '../../services/data/todoService.js'

export default function ListSharing({ list }) {
  const { user } = useAuth()
  const toast = useToast()
  const userKey = user?.id ?? null
  const [shares, setShares] = useState([])
  const [email, setEmail] = useState('')
  const [canEdit, setCanEdit] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const isOwner = list.userId === user?.id

  useEffect(() => {
    if (!isOwner) return undefined
    let active = true
    async function loadShares() {
      try {
        const results = await todoService.listShares(userKey, list.id)
        if (active) setShares(results)
      } catch (requestError) {
        if (active) toast.error('Could not load shared users', requestError.message)
      } finally {
        if (active) setLoading(false)
      }
    }
    const timeout = window.setTimeout(loadShares, 0)
    return () => {
      active = false
      window.clearTimeout(timeout)
    }
  }, [isOwner, list.id, toast, userKey])

  async function handleShare(event) {
    event.preventDefault()
    const validation = getEmailError(email)
    if (validation) {
      setError(validation)
      document.getElementById(`share-email-${list.id}`)?.focus()
      return
    }
    setSaving(true)
    try {
      await todoService.shareList(userKey, list.id, email.trim(), canEdit)
      setShares(await todoService.listShares(userKey, list.id))
      setEmail('')
      setCanEdit(false)
      setError('')
      toast.success('List shared')
    } catch (requestError) {
      toast.error('Could not share list', requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function removeShare(recipientId) {
    try {
      await todoService.removeShare(userKey, list.id, recipientId)
      setShares((current) => current.filter((share) => share.recipientId !== recipientId))
      toast.success('Sharing removed')
    } catch (requestError) {
      toast.error('Could not remove sharing', requestError.message)
    }
  }

  if (!isOwner) return null

  return (
    <section aria-labelledby={`sharing-heading-${list.id}`} className="rounded-lg border border-line bg-surface p-5 sm:p-6">
      <h2 id={`sharing-heading-${list.id}`} className="text-h4 text-ink">Share this list</h2>
      <p className="mt-1 text-body-sm text-ink-secondary">
        Share with a registered IBTask user and choose whether they can edit tasks.
      </p>
      <form onSubmit={handleShare} noValidate className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
        <TextField
          id={`share-email-${list.id}`}
          label="User email"
          type="email"
          autoComplete="email"
          placeholder="person@example.com"
          value={email}
          error={error}
          onChange={(event) => {
            setEmail(event.target.value)
            if (error) setError('')
          }}
        />
        <Checkbox checked={canEdit} onChange={(event) => setCanEdit(event.target.checked)} label="Can edit" />
        <Button type="submit" loading={saving}>Share</Button>
      </form>

      {loading && <p role="status" className="mt-4 text-body-sm text-ink-secondary">Loading shared users…</p>}
      {!loading && shares.length > 0 && (
        <ul className="mt-5 divide-y divide-line border-t border-line">
          {shares.map((share) => (
            <li key={share.recipientId} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-body-sm font-medium text-ink">{share.email}</p>
                <p className="text-caption text-ink-secondary">{share.canEdit ? 'Can edit' : 'View only'}</p>
              </div>
              <Button variant="secondary" size="small" onClick={() => removeShare(share.recipientId)}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
