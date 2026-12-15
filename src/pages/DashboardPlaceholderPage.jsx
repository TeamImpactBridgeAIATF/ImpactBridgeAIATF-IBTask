import { useState } from 'react'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import { useToast } from '../components/ui/Toast.jsx'
import { AUTH_MODE } from '../config/authConfig.js'
import { useAuth } from '../hooks/useAuth.js'

// Placeholder only. The team builds the real dashboard and replaces this file.
// This page is protected: ProtectedRoute only renders it for a signed-in user.
export default function DashboardPlaceholderPage() {
  const { user, signOut } = useAuth()
  const toast = useToast()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    try {
      // On success the ProtectedRoute sends the user to /login. Nothing else is needed here.
      await signOut()
    } catch {
      toast.error('Could not log out', 'Your session was cleared on this device.')
      setLoggingOut(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas px-6 text-center">
      <p className="text-caption font-semibold uppercase tracking-wider text-primary-700">Dashboard placeholder</p>
      <h1 className="text-h1 text-ink">Welcome, {user?.fullName}</h1>
      <p className="max-w-md text-body text-ink-secondary">Signed in as {user?.email}.</p>
      <p className="max-w-md text-body text-ink-secondary">
        The real dashboard is built by the team and will replace this page.
      </p>

      {AUTH_MODE === 'mock' && (
        <Alert tone="info" title="Demo session" className="max-w-md text-left">
          This is a mock sign-in. No real account was used, and the session is kept only in this browser.
        </Alert>
      )}

      <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
        Log out
      </Button>

      <ConfirmDialog
        open={confirmOpen}
        title="Log out of IBTask?"
        description="You can log back in whenever you're ready to continue managing your tasks."
        confirmLabel="Log out"
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </main>
  )
}
