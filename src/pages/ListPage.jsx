import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import { useToast } from '../hooks/useToast.js'
import { useListDetail } from '../features/items/useListDetail.js'
import AddItemForm from '../components/items/AddItemForm.jsx'
import FilterTabs from '../components/items/FilterTabs.jsx'
import ItemRow from '../components/items/ItemRow.jsx'
import ListFormDialog from '../components/lists/ListFormDialog.jsx'
import ListSharing from '../components/lists/ListSharing.jsx'
import ListTimer from '../components/lists/ListTimer.jsx'
import DataModeBanner from '../components/common/DataModeBanner.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import { ArrowLeft, ListTodo, Pencil, Trash2 } from '../components/ui/icons.js'
import { sortItems } from '../lib/listStats.js'
import { useAuth } from '../hooks/useAuth.js'

export default function ListPage() {
  const { listId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const detail = useListDetail(listId)
  const { user } = useAuth()

  const [renaming, setRenaming] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deletingList, setDeletingList] = useState(false)
  const [confirmClearCompleted, setConfirmClearCompleted] = useState(false)
  const [clearingCompleted, setClearingCompleted] = useState(false)
  const [draggedItemId, setDraggedItemId] = useState(null)

  if (detail.status === 'loading') {
    return (
      <p role="status" className="text-body text-ink-secondary">
        Loading your list…
      </p>
    )
  }

  if (detail.status === 'not-found') {
    return (
      <EmptyState
        icon={ListTodo}
        title="This list could not be found"
        description="It may have been deleted, or it belongs to another account."
        action={
          <Link
            to="/dashboard"
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary-500 px-4 text-body font-medium text-inverse hover:bg-primary-600"
          >
            Back to all lists
          </Link>
        }
      />
    )
  }

  if (detail.status === 'error') {
    return (
      <Alert tone="error" title="Could not load this list" className="flex-col">
        <p>{detail.error}</p>
        <Button variant="secondary" size="small" className="mt-3" onClick={detail.reload}>
          Try again
        </Button>
      </Alert>
    )
  }

  const { list, summary, allItems, visibleItems, filter, setFilter } = detail
  const isOwner = list.userId === user?.id
  const openItems = visibleItems.filter((item) => !item.isDone)
  const doneItems = visibleItems.filter((item) => item.isDone)

  async function handleRename(name) {
    await detail.renameList(name)
    toast.success('List renamed')
    setRenaming(false)
  }

  async function handleDeleteList() {
    setDeletingList(true)
    try {
      await detail.deleteList()
      toast.success('List deleted')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      toast.error('Could not delete the list', err.message)
      setDeletingList(false)
    }
  }

  async function handleToggle(item) {
    try {
      await detail.updateItem(item.id, { isDone: !item.isDone })
    } catch (err) {
      toast.error('Could not update the item', err.message)
    }
  }

  async function handleDeleteItem(item) {
    try {
      await detail.deleteItem(item.id)
      toast.success('Item deleted')
    } catch (err) {
      toast.error('Could not delete the item', err.message)
    }
  }

  async function handleClearCompleted() {
    setClearingCompleted(true)
    try {
      await detail.clearCompleted()
      toast.success('Completed items cleared')
      setConfirmClearCompleted(false)
    } catch (err) {
      toast.error('Could not clear completed items', err.message)
    } finally {
      setClearingCompleted(false)
    }
  }

  async function moveItem(itemId, targetItem) {
    if (!itemId || itemId === targetItem.id) return
    const source = allItems.find((item) => item.id === itemId)
    if (!source || source.isDone !== targetItem.isDone) return

    const group = allItems
      .filter((item) => item.isDone === source.isDone)
      .sort((a, b) => a.position - b.position)
      .map((item) => item.id)
    const from = group.indexOf(itemId)
    const to = group.indexOf(targetItem.id)
    if (from < 0 || to < 0) return
    group.splice(to, 0, group.splice(from, 1)[0])

    const ordered = sortItems(allItems).map((item) => item.id)
    const positions = ordered.reduce((result, id, index) => {
      const item = allItems.find((candidate) => candidate.id === id)
      if (item.isDone === source.isDone) result.push(index)
      return result
    }, [])
    positions.forEach((position, index) => {
      ordered[position] = group[index]
    })

    try {
      await detail.reorderItems(ordered)
    } catch (err) {
      toast.error('Could not reorder items', err.message)
    }
  }

  function moveByKeyboard(item, direction) {
    const siblings = item.isDone ? doneItems : openItems
    const index = siblings.findIndex((candidate) => candidate.id === item.id)
    const target = siblings[index + direction]
    if (target) moveItem(item.id, target)
  }

  return (
    <div className="flex flex-col gap-8">
      <Link to="/dashboard" className="inline-flex min-h-11 items-center gap-2 self-start text-body-sm font-medium text-link hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All lists
      </Link>

      <DataModeBanner />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="break-words text-h1 text-ink">{list.name}</h1>
          <p className="mt-2 text-body text-ink-secondary">
            <span className="font-semibold text-ink tabular-nums">{summary.open}</span> open,{' '}
            <span className="tabular-nums">{summary.done}</span> done
          </p>
          {!isOwner && (
            <p className="mt-1 text-body-sm text-ink-secondary">
              Shared with you · {list.canEdit ? 'Can edit' : 'View only'}
            </p>
          )}
        </div>
        {isOwner && (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setRenaming(true)}>
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Rename
            </Button>
            <Button variant="secondary" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete
            </Button>
          </div>
        )}
      </header>

      {list.canEdit && (
        <section aria-label="Add an item">
          <AddItemForm onAdd={detail.addItem} />
        </section>
      )}

      <ListTimer listId={list.id} canManage={list.canEdit} />
      <ListSharing list={list} />

      {allItems.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <FilterTabs
            value={filter}
            onChange={setFilter}
            counts={{ all: summary.total, open: summary.open, done: summary.done }}
          />
          {list.canEdit && summary.done > 0 && (
            <Button variant="secondary" onClick={() => setConfirmClearCompleted(true)}>
              Clear completed
            </Button>
          )}
        </div>
      )}

      {allItems.length === 0 && (
        <EmptyState
          icon={ListTodo}
          title="No items yet"
          description={list.canEdit ? 'Add your first item above, then tick it off when it is done.' : 'This shared list does not have any items yet.'}
        />
      )}

      {allItems.length > 0 && visibleItems.length === 0 && (
        <EmptyState
          title={filter === 'done' ? 'Nothing completed yet' : 'Nothing open right now'}
          description={filter === 'done' ? 'Items you tick off will appear here.' : 'Everything here is done.'}
        />
      )}

      {openItems.length > 0 && (
        <section aria-labelledby="open-heading">
          <h2 id="open-heading" className="text-h5 text-ink">
            Open
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {openItems.map((item, index) => (
              <ItemRow
                key={item.id}
                item={item}
                onToggle={list.canEdit ? handleToggle : undefined}
                onSave={list.canEdit ? (itemId, changes) => detail.updateItem(itemId, changes) : undefined}
                onDelete={list.canEdit ? handleDeleteItem : undefined}
                canEdit={list.canEdit}
                canMoveUp={index > 0}
                canMoveDown={index < openItems.length - 1}
                onMoveUp={list.canEdit ? (target) => moveByKeyboard(target, -1) : undefined}
                onMoveDown={list.canEdit ? (target) => moveByKeyboard(target, 1) : undefined}
                onDragStart={list.canEdit ? (event, target) => {
                  setDraggedItemId(target.id)
                  event.dataTransfer.effectAllowed = 'move'
                } : undefined}
                onDragOver={(event) => event.preventDefault()}
                onDrop={list.canEdit ? (event, target) => {
                  event.preventDefault()
                  moveItem(draggedItemId, target)
                  setDraggedItemId(null)
                } : undefined}
              />
            ))}
          </ul>
        </section>
      )}

      {doneItems.length > 0 && (
        <section aria-labelledby="done-heading">
          <h2 id="done-heading" className="text-h5 text-ink-secondary">
            Completed
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {doneItems.map((item, index) => (
              <ItemRow
                key={item.id}
                item={item}
                onToggle={list.canEdit ? handleToggle : undefined}
                onSave={list.canEdit ? (itemId, changes) => detail.updateItem(itemId, changes) : undefined}
                onDelete={list.canEdit ? handleDeleteItem : undefined}
                canEdit={list.canEdit}
                canMoveUp={index > 0}
                canMoveDown={index < doneItems.length - 1}
                onMoveUp={list.canEdit ? (target) => moveByKeyboard(target, -1) : undefined}
                onMoveDown={list.canEdit ? (target) => moveByKeyboard(target, 1) : undefined}
                onDragStart={list.canEdit ? (event, target) => {
                  setDraggedItemId(target.id)
                  event.dataTransfer.effectAllowed = 'move'
                } : undefined}
                onDragOver={(event) => event.preventDefault()}
                onDrop={list.canEdit ? (event, target) => {
                  event.preventDefault()
                  moveItem(draggedItemId, target)
                  setDraggedItemId(null)
                } : undefined}
              />
            ))}
          </ul>
        </section>
      )}

      {renaming && (
        <ListFormDialog mode="rename" initialName={list.name} onSubmit={handleRename} onClose={() => setRenaming(false)} />
      )}

      <ConfirmDialog
        open={confirmDelete}
        destructive
        loading={deletingList}
        title={`Delete "${list.name}"?`}
        description="This permanently deletes the list and all of its items. This can't be undone."
        confirmLabel="Delete list"
        onConfirm={handleDeleteList}
        onCancel={() => setConfirmDelete(false)}
      />

      <ConfirmDialog
        open={confirmClearCompleted}
        destructive
        loading={clearingCompleted}
        title="Clear completed items?"
        description={`This permanently removes ${summary.done} completed ${summary.done === 1 ? 'item' : 'items'} from this list.`}
        confirmLabel="Clear completed"
        onConfirm={handleClearCompleted}
        onCancel={() => setConfirmClearCompleted(false)}
      />
    </div>
  )
}
