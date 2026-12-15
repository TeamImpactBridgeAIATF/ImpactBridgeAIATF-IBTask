import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import Button from '../ui/Button.jsx'
import ConfirmDialog from '../ui/ConfirmDialog.jsx'
import Logo from '../ui/Logo.jsx'
import { LogOut, X } from '../ui/icons.js'
import { cn } from '../../lib/cn.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../ui/Toast.jsx'

const navItem = (active) =>
  cn(
    'flex min-h-11 items-center rounded-md px-3 text-body-sm font-medium transition-colors',
    active ? 'bg-inverse/10 text-inverse' : 'text-inverse/80 hover:bg-inverse/10 hover:text-inverse'
  )

// The dark sidebar from the Figma dashboard. On small screens it slides in as a drawer.
export default function AppSidebar({ open, onClose }) {
  const { user, signOut } = useAuth()
  const toast = useToast()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    try {
      // On success the ProtectedRoute sends the user to /login.
      await signOut()
    } catch {
      toast.error('Could not log out', 'Your session was cleared on this device.')
      setLoggingOut(false)
    }
  }

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-ink/40 lg:hidden" onClick={onClose} aria-hidden="true" />}

      <aside
        aria-label="Main navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-ink p-6 text-inverse transition-transform duration-200',
          'lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between">
          <Logo variant="dark" width={128} />
          <Button
            variant="icon"
            size="icon"
            aria-label="Close navigation"
            onClick={onClose}
            className="text-inverse hover:bg-inverse/10 hover:text-inverse lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>

        <p className="mt-10 text-caption font-semibold uppercase tracking-wider text-primary-300">Workspace</p>
        <nav className="mt-3 flex flex-col gap-1">
          <NavLink to="/dashboard" end onClick={onClose} className={({ isActive }) => navItem(isActive)}>
            Overview
          </NavLink>
          <Link to="/dashboard#my-lists" onClick={onClose} className={navItem(false)}>
            My lists
          </Link>
        </nav>

        <p className="mt-8 text-caption font-semibold uppercase tracking-wider text-primary-300">Account</p>
        <NavLink
          to="/settings"
          onClick={onClose}
          className={({ isActive }) => cn('mt-3', navItem(isActive))}
        >
          Settings and security
        </NavLink>

        <div className="mt-auto border-t border-inverse/10 pt-5">
          <p className="truncate text-body-sm font-semibold">{user?.fullName}</p>
          <p className="truncate text-caption text-inverse/70">{user?.email}</p>
          <Button variant="secondary" className="mt-4 w-full" onClick={() => setConfirmOpen(true)}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Log out
          </Button>
        </div>
      </aside>

      {/* Rendered outside the sidebar: a transformed parent would misplace a fixed-position dialog. */}
      <ConfirmDialog
        open={confirmOpen}
        title="Log out of IBTask?"
        description="You can log back in whenever you're ready to continue managing your tasks."
        confirmLabel="Log out"
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}
