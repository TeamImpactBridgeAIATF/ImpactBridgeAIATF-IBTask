import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { CircleAlert, CircleCheck, X } from './icons.js'

const ToastContext = createContext(null)
const DURATION_MS = 5000

const tones = {
  success: { Icon: CircleCheck, box: 'border-success/40', icon: 'text-success-text' },
  error: { Icon: CircleAlert, box: 'border-error/30', icon: 'text-error' },
}

// Shows short, non-blocking messages. Announced through a polite live region.
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const show = useCallback(
    (tone, title, message) => {
      nextId.current += 1
      const id = nextId.current
      setToasts((current) => [...current, { id, tone, title, message }])
      window.setTimeout(() => dismiss(id), DURATION_MS)
    },
    [dismiss]
  )

  const api = {
    success: (title, message) => show('success', title, message),
    error: (title, message) => show('error', title, message),
  }

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        role="region"
        aria-label="Notifications"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:inset-x-auto sm:right-6 sm:bottom-6"
      >
        {toasts.map((toast) => {
          const { Icon, box, icon } = tones[toast.tone]
          return (
            <div
              key={toast.id}
              className={cn(
                'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-md border bg-surface p-4 shadow-elevation-md',
                box
              )}
            >
              <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', icon)} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-label font-semibold text-ink">{toast.title}</p>
                {toast.message && <p className="mt-1 text-body-sm text-ink-secondary">{toast.message}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-secondary hover:text-ink focus:outline-none"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside ToastProvider')
  return context
}
