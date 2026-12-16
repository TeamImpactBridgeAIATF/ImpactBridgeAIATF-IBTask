import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import { useToast } from '../hooks/useToast.js'
import { useAuth } from '../hooks/useAuth.js'
import { useListsOverview } from '../features/lists/useListsOverview.js'
import ListCard from '../components/lists/ListCard.jsx'
import ListFormDialog from '../components/lists/ListFormDialog.jsx'
import DataModeBanner from '../components/common/DataModeBanner.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import { Plus, ListTodo } from '../components/ui/icons.js'
import { cn } from '../lib/cn.js'

function greetingForNow() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

// A coloured count card, using the Figma semantic colours for open (amber) and completed (sage).
function StatCard({ label, value, tone }) {
  return (
    <div
      className={cn(
        'rounded-lg px-5 py-4',
        tone === 'open' ? 'bg-warning-bg text-warning-text' : 'bg-success-bg text-success-text'
      )}
    >
      <p className="text-h2 tabular-nums">{value}</p>
      <p className="text-body-sm">{label}</p>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const toast = useToast()
  const location = useLocation()
  const { lists, status, error, reload, createList, renameList, deleteList } = useListsOverview()

  const [formMode, setFormMode] = useState(null) // null | 'create' | 'rename'
  const [editingList, setEditingList] = useState(null)
  const [deletingList, setDeletingList] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // The sidebar's "My lists" link points to #my-lists. Scroll to that section once the lists have loaded.
  useEffect(() => {
    if (location.hash === '#my-lists') {
      document.getElementById('my-lists')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [location.hash, status])

  const totals = useMemo(
    () =>
      lists.reduce(
        (sum, list) => ({ open: sum.open + (list.counts?.open ?? 0), done: sum.done + (list.counts?.done ?? 0) }),
        { open: 0, done: 0 }
      ),
    [lists]
  )

  const firstName = user?.fullName?.split(' ')[0] ?? 'there'
  const summary =
    lists.length === 0
      ? 'Create your first list to start planning.'
      : totals.open === 0
        ? 'Everything is done. A clear slate.'
        : `You have ${totals.open} open ${totals.open === 1 ? 'item' : 'items'} across your lists.`

  async function handleSave(name) {
    if (formMode === 'create') {
      await createList(name)
      toast.success('List created')
    } else {
      await renameList(editingList.id, name)
      toast.success('List renamed')
    }
    setFormMode(null)
    setEditingList(null)
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteList(deletingList.id)
      toast.success(`"${deletingList.name}" deleted`)
      setDeletingList(null)
    } catch (err) {
      toast.error('Could not delete the list', err.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <DataModeBanner />

      <section>
        <p className="text-caption font-semibold uppercase tracking-wider text-primary-700">Your workspace</p>
        <h1 className="mt-2 text-h1 text-ink">
          {greetingForNow()}, {firstName}
        </h1>
        <p className="mt-2 text-body text-ink-secondary">{summary}</p>
      </section>

      <section aria-label="Totals" className="grid grid-cols-2 gap-4">
        <StatCard label="Open items" value={totals.open} tone="open" />
        <StatCard label="Completed items" value={totals.done} tone="done" />
      </section>

      <section id="my-lists" className="scroll-mt-24">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-h4 text-ink">My lists</h2>
          <Button onClick={() => setFormMode('create')}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New list
          </Button>
        </div>

        {status === 'loading' && (
          <p role="status" className="text-body-sm text-ink-secondary">
            Loading your lists…
          </p>
        )}

        {status === 'error' && (
          <Alert tone="error" title="Could not load your lists" className="flex-col">
            <p>{error}</p>
            <Button variant="secondary" size="small" className="mt-3" onClick={reload}>
              Try again
            </Button>
          </Alert>
        )}

        {status === 'ready' && lists.length === 0 && (
          <EmptyState
            icon={ListTodo}
            title="No lists yet"
            description="Create a list for a project, a goal, or a day of errands."
            action={
              <Button onClick={() => setFormMode('create')}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create a list
              </Button>
            }
          />
        )}

        {status === 'ready' && lists.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {lists.map((list) => (
              <ListCard
                key={list.id}
                list={list}
                canManage={list.userId === user?.id}
                onRename={(target) => {
                  setEditingList(target)
                  setFormMode('rename')
                }}
                onDelete={setDeletingList}
              />
            ))}
          </div>
        )}
      </section>

      {formMode && (
        <ListFormDialog
          mode={formMode}
          initialName={editingList?.name ?? ''}
          onSubmit={handleSave}
          onClose={() => {
            setFormMode(null)
            setEditingList(null)
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingList)}
        destructive
        loading={deleting}
        title={`Delete "${deletingList?.name ?? ''}"?`}
        description="This permanently deletes the list and all of its items. This can't be undone."
        confirmLabel="Delete list"
        onConfirm={handleDelete}
        onCancel={() => setDeletingList(null)}
      />
    </div>
  )
}
