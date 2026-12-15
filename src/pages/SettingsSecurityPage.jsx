
import { useState } from 'react'
import Button from '../components/ui/Button.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import { Lock, ShieldCheck, User } from '../components/ui/icons.js'
import { useAuth } from '../hooks/useAuth.js'
import { useToast } from '../components/ui/Toast.jsx'
import { supabase } from '../lib/supabaseClient.js'

function InfoRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-line py-4 last:border-b-0 sm:flex-row sm:justify-between">
      <dt className="text-body-sm text-ink-secondary">{label}</dt>
      <dd className="break-all text-body-sm font-medium text-ink">
        {value || 'Not provided'}
      </dd>
    </div>
  )
}

export default function SettingsSecurityPage() {
  const { user, signOut } = useAuth()
  const toast = useToast()

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)

  async function handlePasswordChange(e) {
    e.preventDefault()

    if (password.length < 8) {
      toast.error('Password too short', 'Use at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setSaving(true)

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      })

      if (error) throw error

      toast.success('Password changed successfully')
      setPassword('')
      setConfirmPassword('')
    } catch (error) {
      toast.error('Password change failed', error.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await signOut()
    } catch {
      toast.error('Could not log out')
      setLoggingOut(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <header>
        <p className="text-caption font-semibold uppercase tracking-wider text-primary-700">
          Account
        </p>
        <h1 className="mt-2 text-h1 text-ink">
          Settings and security
        </h1>
        <p className="mt-2 text-body text-ink-secondary">
          Manage your account and password.
        </p>
      </header>

      <section className="rounded-lg border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <User className="h-5 w-5 text-primary-700" />
          <h2 className="text-h4 text-ink">Account details</h2>
        </div>

        <dl className="mt-4">
          <InfoRow label="Name" value={user?.fullName} />
          <InfoRow label="Email address" value={user?.email} />
        </dl>
      </section>

      <section className="rounded-lg border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-success-text" />
          <h2 className="text-h4 text-ink">Security</h2>
        </div>

        <div className="mt-5 rounded-md bg-surface-muted p-4">
          <div className="flex items-center gap-3">
            <Lock className="h-5 w-5 text-ink-secondary" />
            <div>
              <p className="font-semibold text-ink">Secure Supabase session</p>
              <p className="text-body-sm text-ink-secondary">
                Your account session is managed by Supabase.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="mt-6 flex flex-col gap-4">
          <h3 className="text-h4 text-ink">Change password</h3>

          <label className="flex flex-col gap-2 text-body-sm font-medium">
            New password
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              className="rounded-md border border-line bg-canvas px-3 py-3 text-ink"
            />
          </label>

          <label className="flex flex-col gap-2 text-body-sm font-medium">
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="rounded-md border border-line bg-canvas px-3 py-3 text-ink"
            />
          </label>

          <Button type="submit" disabled={saving}>
            {saving ? 'Updating...' : 'Update password'}
          </Button>
        </form>

        <div className="mt-8 border-t border-line pt-5">
          <p className="font-semibold text-ink">Sign out</p>
          <p className="mb-3 mt-1 text-body-sm text-ink-secondary">
            Sign out of your IBList account on this device.
          </p>
          <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
            Log out
          </Button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title="Log out of IBList?"
        description="You will need to sign in again to access your account."
        confirmLabel="Log out"
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
