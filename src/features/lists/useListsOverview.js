
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { listService } from '../../services/listService.js'
import { itemService } from '../../services/itemService.js'

export function useListsOverview() {
  const { user } = useAuth()
  const userKey = user?.id ?? null

  const [lists, setLists] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!userKey) {
      setLists([])
      setStatus('ready')
      return
    }

    setStatus('loading')

    try {
      const data = await listService.getLists()

      const listsWithCounts = await Promise.all(
        data.map(async (list) => {
          const items = await itemService.getItems(list.id)

          const open = items.filter((item) => !item.is_done).length
          const done = items.filter((item) => item.is_done).length

          return {
            ...list,
            counts: { open, done },
          }
        })
      )

      setLists(listsWithCounts)
      setError('')
      setStatus('ready')
    } catch (err) {
      setError(err.message || 'Something went wrong.')
      setStatus('error')
    }
  }, [userKey])

  useEffect(() => {
    load()
  }, [load])

  const createList = useCallback(async (name) => {
    const list = await listService.createList(name)
    await load()
    return list
  }, [load])

  const renameList = useCallback(async (listId, name) => {
    const result = await listService.renameList(listId, name)
    await load()
    return result
  }, [load])

  const deleteList = useCallback(async (listId) => {
    await listService.deleteList(listId)
    await load()
  }, [load])

  return {
    lists,
    status,
    error,
    reload: load,
    createList,
    renameList,
    deleteList,
  }
}
