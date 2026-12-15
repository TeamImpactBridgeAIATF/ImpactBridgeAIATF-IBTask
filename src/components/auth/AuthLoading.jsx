import { LoaderCircle } from '../ui/icons.js'

// Shown while the app checks for a saved session. Private content is never rendered during this check.
export default function AuthLoading() {
  return (
    <div role="status" className="flex min-h-screen items-center justify-center gap-3 bg-canvas text-body text-ink-secondary">
      <LoaderCircle className="h-5 w-5 animate-spin text-primary-500" aria-hidden="true" />
      <span>Checking your session…</span>
    </div>
  )
}
