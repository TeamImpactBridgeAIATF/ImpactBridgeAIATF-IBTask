import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { todoService } from '../../services/data/todoService.js'
import { filterItems, sortItems, summariseItems } from '../../lib/listStats.js'

// Loads one list and its items, and provides the item actions. The screen only renders what this hook returns.
export function useListDetail(listId) {
  const { user } = useAuth()
  const userKey = user?.email ?? null
  const [list, setList] = useState(null)
  const [allItems, setAllItems] = useState([])
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'not-found' | 'error'
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  const load = useCallback(async () => {
    try {
      const [loadedList, loadedItems] = await Promise.all([
        todoService.getList(userKey, listId),
        todoService.listItems(userKey, listId),
      ])
      setList(loadedList)
      setAllItems(loadedItems)
      setError('')
      setStatus('ready')
    } catch (err) {
      if (err.status === 404) {
        setStatus('not-found')
      } else {
        setError(err.message)
        setStatus('error')
      }
    }
  }, [userKey, listId])

  useEffect(() => {
    const timeout = window.setTimeout(load, 0)
    return () => window.clearTimeout(timeout)
  }, [load])

  const summary = useMemo(() => summariseItems(allItems), [allItems])
  const visibleItems = useMemo(() => filterItems(sortItems(allItems), filter), [allItems, filter])

  // Each action reloads afterwards. Errors are thrown for the caller to display.
  const addItem = useCallback(
    async (text, dueDate) => {
      await todoService.createItem(userKey, listId, text, dueDate)
      await load()
    },
    [userKey, listId, load]
  )

  const updateItem = useCallback(
    async (itemId, changes) => {
      await todoService.updateItem(userKey, listId, itemId, changes)
      await load()
    },
    [userKey, listId, load]
  )

  const deleteItem = useCallback(
    async (itemId) => {
      await todoService.deleteItem(userKey, listId, itemId)
      await load()
    },
    [userKey, listId, load]
  )

  const renameList = useCallback(
    async (name) => {
      await todoService.renameList(userKey, listId, name)
      await load()
    },
    [userKey, listId, load]
  )

  const deleteList = useCallback(() => todoService.deleteList(userKey, listId), [userKey, listId])

  const clearCompleted = useCallback(async () => {
    await todoService.clearCompleted(userKey, listId)
    await load()
  }, [userKey, listId, load])

  const reorderItems = useCallback(
    async (itemIds) => {
      await todoService.reorderItems(userKey, listId, itemIds)
      await load()
    },
    [userKey, listId, load]
  )

  return {
    list,
    status,
    error,
    reload: load,
    summary,
    allItems,
    visibleItems,
    filter,
    setFilter,
    addItem,
    updateItem,
    deleteItem,
    renameList,
    deleteList,
    clearCompleted,
    reorderItems,
  }
}
