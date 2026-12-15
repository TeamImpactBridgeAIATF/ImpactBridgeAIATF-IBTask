import { ApiError } from '../api/apiClient.js'
import { getBrowserStorage } from '../../lib/storage.js'
import { summariseItems } from '../../lib/listStats.js'
import { getItemTextError, getListNameError } from '../../lib/todoValidation.js'

// DEVELOPMENT ONLY. Keeps lists and items in THIS browser's localStorage, one bucket per user.
// Nothing is sent to a server. The UI shows a "Development data" notice while this adapter is active.
// Passwords are never stored here. Only lists and items are.
//
// It implements the same methods as apiDataAdapter.js, so the rest of the app cannot tell them apart.
// Item and list shapes match the frontend's camelCase model (see docs/BACKEND_INTEGRATION.md).

export const DEV_DATA_KEY = 'ibtask.dev-data.v1'

let sequence = 0
const makeId = (prefix) => `${prefix}-${Date.now().toString(36)}-${(++sequence).toString(36)}`

export function createDevDataAdapter({
  storage = getBrowserStorage(),
  now = () => new Date().toISOString(),
  delayMs = 150,
} = {}) {
  const wait = () => new Promise((resolve) => setTimeout(resolve, delayMs))

  function readAll() {
    let raw = null
    try {
      raw = storage.getItem(DEV_DATA_KEY)
    } catch {
      return {}
    }
    if (!raw) return {}
    try {
      const data = JSON.parse(raw)
      return data && typeof data === 'object' ? data : {}
    } catch {
      return {}
    }
  }

  function writeAll(all) {
    try {
      storage.setItem(DEV_DATA_KEY, JSON.stringify(all))
    } catch {
      // Storage is full or blocked. The change is lost on refresh, which is acceptable for development data.
    }
  }

  function bucketFor(all, userKey) {
    if (!userKey) throw new ApiError(401, 'UNAUTHENTICATED', 'Log in to see your lists.')
    const bucket = all[userKey]
    return bucket && Array.isArray(bucket.lists) && Array.isArray(bucket.items)
      ? bucket
      : { lists: [], items: [] }
  }

  // Read-only access to one user's data.
  function read(userKey, fn) {
    return fn(bucketFor(readAll(), userKey))
  }

  // Read-and-write access. Only the signed-in user's bucket is ever touched.
  function mutate(userKey, fn) {
    const all = readAll()
    const bucket = bucketFor(all, userKey)
    const result = fn(bucket)
    all[userKey] = bucket
    writeAll(all)
    return result
  }

  const countsFor = (bucket, listId) => summariseItems(bucket.items.filter((item) => item.listId === listId))
  const withCounts = (bucket, list) => ({ ...list, counts: countsFor(bucket, list.id) })

  function findList(bucket, listId) {
    const list = bucket.lists.find((candidate) => candidate.id === listId)
    if (!list) throw new ApiError(404, 'NOT_FOUND', 'This list could not be found.')
    return list
  }

  // An item is found only inside the list it is named under, as on the server.
  function findItem(bucket, listId, itemId) {
    const item = bucket.items.find((candidate) => candidate.id === itemId && candidate.listId === listId)
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'This item could not be found.')
    return item
  }

  function assertValid(message) {
    if (message) throw new ApiError(422, 'VALIDATION', message)
  }

  return {
    async listLists(userKey) {
      await wait()
      return read(userKey, (bucket) => bucket.lists.map((list) => withCounts(bucket, list)))
    },

    async getList(userKey, listId) {
      await wait()
      return read(userKey, (bucket) => withCounts(bucket, findList(bucket, listId)))
    },

    async createList(userKey, name) {
      await wait()
      assertValid(getListNameError(name))
      const stamp = now()
      return mutate(userKey, (bucket) => {
        const list = { id: makeId('list'), name: name.trim(), createdAt: stamp, updatedAt: stamp }
        bucket.lists.push(list)
        return withCounts(bucket, list)
      })
    },

    async renameList(userKey, listId, name) {
      await wait()
      assertValid(getListNameError(name))
      return mutate(userKey, (bucket) => {
        const list = findList(bucket, listId)
        list.name = name.trim()
        list.updatedAt = now()
        return withCounts(bucket, list)
      })
    },

    async deleteList(userKey, listId) {
      await wait()
      mutate(userKey, (bucket) => {
        findList(bucket, listId)
        bucket.lists = bucket.lists.filter((list) => list.id !== listId)
        bucket.items = bucket.items.filter((item) => item.listId !== listId) // cascade, as the database does
      })
      return null
    },

    async listItems(userKey, listId) {
      await wait()
      return read(userKey, (bucket) => {
        findList(bucket, listId)
        return bucket.items
          .filter((item) => item.listId === listId)
          .sort((a, b) => a.position - b.position)
      })
    },

    async createItem(userKey, listId, text) {
      await wait()
      assertValid(getItemTextError(text))
      const stamp = now()
      return mutate(userKey, (bucket) => {
        findList(bucket, listId)
        const siblings = bucket.items.filter((item) => item.listId === listId)
        const position = siblings.length ? Math.max(...siblings.map((item) => item.position)) + 1 : 0
        const item = { id: makeId('item'), listId, text: text.trim(), isDone: false, position, createdAt: stamp, updatedAt: stamp }
        bucket.items.push(item)
        return item
      })
    },

    async updateItem(userKey, listId, itemId, changes) {
      await wait()
      if (changes.text !== undefined) assertValid(getItemTextError(changes.text))
      return mutate(userKey, (bucket) => {
        const item = findItem(bucket, listId, itemId)
        if (changes.text !== undefined) item.text = changes.text.trim()
        if (changes.isDone !== undefined) item.isDone = Boolean(changes.isDone)
        item.updatedAt = now()
        return { ...item }
      })
    },

    async deleteItem(userKey, listId, itemId) {
      await wait()
      mutate(userKey, (bucket) => {
        findItem(bucket, listId, itemId)
        bucket.items = bucket.items.filter((item) => item.id !== itemId)
      })
      return null
    },
  }
}

export const devDataAdapter = createDevDataAdapter()
