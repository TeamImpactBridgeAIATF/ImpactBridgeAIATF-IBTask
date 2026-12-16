
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { todoService } from '../../services/data/todoService.js'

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
      const data = await todoService.listLists()
      setLists(data)
      setError('')
      setStatus('ready')
    } catch (err) {
      setError(err.message || 'Something went wrong.')
      setStatus('error')
    }
  }, [userKey])

  useEffect(() => {
    const timeout = window.setTimeout(load, 0)
    return () => window.clearTimeout(timeout)
  }, [load, userKey])

  const createList = useCallback(async (name) => {
    const list = await todoService.createList(userKey, name)
    await load()
    return list
  }, [userKey, load])

  const renameList = useCallback(async (listId, name) => {
    const result = await todoService.renameList(userKey, listId, name)
    await load()
    return result
  }, [userKey, load])

  const deleteList = useCallback(async (listId) => {
    await todoService.deleteList(userKey, listId)
    await load()
  }, [userKey, load])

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
