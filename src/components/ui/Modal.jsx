import { useEffect, useId, useRef } from 'react'
import { cn } from '../../lib/cn.js'

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Accessible dialog: traps focus while open, closes on Escape, and returns focus to the element that opened it.
export default function Modal({ open, onClose, title, description, children, dismissible = true, className }) {
  const panelRef = useRef(null)
  const titleId = useId()
  const descriptionId = useId()

  // Keep the latest onClose in a ref, so the effect does not re-run and move focus on every render.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return undefined

    const opener = document.activeElement
    const panel = panelRef.current
    const focusable = () => Array.from(panel.querySelectorAll(FOCUSABLE))
    ;(focusable()[0] ?? panel).focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape' && dismissible) {
        event.preventDefault()
        onCloseRef.current?.()
        return
      }
      if (event.key !== 'Tab') return

      const items = focusable()
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      opener?.focus?.()
    }
  }, [open, dismissible])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (dismissible && event.target === event.currentTarget) onCloseRef.current?.()
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          'max-h-[90vh] w-full overflow-y-auto rounded-t-xl bg-surface p-6 shadow-elevation-modal focus:outline-none',
          'sm:max-w-md sm:rounded-xl',
          className
        )}
      >
        <h2 id={titleId} className="text-h4 text-ink">
          {title}
        </h2>
        {description && (
          <p id={descriptionId} className="mt-2 text-body-sm text-ink-secondary">
            {description}
          </p>
        )}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  )
}
