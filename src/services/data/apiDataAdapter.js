import { summariseItems } from '../../lib/listStats.js'

// PRODUCTION connection to the backend. Every path and field comes from the server's /openapi.json.
//
// The server nests items under their list, so item calls need the list ID.
// Item counts come from GET /api/lists/{id}/items (total_count, done_count, pending_count).
// This makes one request per list on the dashboard. The server's ListResponse has only open_items_count,
// so it cannot provide the done count or the progress bar on its own.
//
// Field names are converted once, here: the server uses snake_case (created_at, is_done, list_id).

const enc = encodeURIComponent

const toList = (raw) => ({
  id: String(raw.id),
  name: raw.name,
  createdAt: raw.created_at,
  updatedAt: raw.updated_at,
})

const toItem = (raw) => ({
  id: String(raw.id),
  listId: String(raw.list_id),
  text: raw.text,
  isDone: Boolean(raw.is_done),
  position: Number(raw.position ?? 0),
  createdAt: raw.created_at,
  updatedAt: raw.updated_at,
})

const EMPTY_COUNTS = { total: 0, done: 0, open: 0, progress: 0 }

// The "userKey" argument exists so both adapters share one signature. The server knows the user from the cookie.
export function createApiDataAdapter(client) {
  async function countsForList(listId) {
    const body = await client.get(`/api/lists/${enc(listId)}/items`)
    const total = body.total_count ?? 0
    const done = body.done_count ?? 0
    return {
      total,
      done,
      open: body.pending_count ?? total - done,
      progress: total === 0 ? 0 : Math.round((done / total) * 100),
    }
  }

  return {
    async listLists() {
      const rows = await client.get('/api/lists')
      const lists = (Array.isArray(rows) ? rows : []).map(toList)
      return Promise.all(lists.map(async (list) => ({ ...list, counts: await countsForList(list.id) })))
    },

    async getList(_userKey, listId) {
      // ListDetailResponse includes the items, so one request gives both the list and its counts.
      const raw = await client.get(`/api/lists/${enc(listId)}`)
      const items = (raw.items ?? []).map(toItem)
      return { ...toList(raw), counts: summariseItems(items) }
    },

    async createList(_userKey, name) {
      return { ...toList(await client.post('/api/lists', { name })), counts: EMPTY_COUNTS }
    },

    async renameList(_userKey, listId, name) {
      return toList(await client.put(`/api/lists/${enc(listId)}`, { name }))
    },

    async deleteList(_userKey, listId) {
      await client.delete(`/api/lists/${enc(listId)}`)
      return null
    },

    async listItems(_userKey, listId) {
      const body = await client.get(`/api/lists/${enc(listId)}/items`)
      return (body.items ?? []).map(toItem)
    },

    async createItem(_userKey, listId, text) {
      return toItem(await client.post(`/api/lists/${enc(listId)}/items`, { text }))
    },

    async updateItem(_userKey, listId, itemId, changes) {
      const body = {}
      if (changes.text !== undefined) body.text = changes.text
      if (changes.isDone !== undefined) body.is_done = changes.isDone
      return toItem(await client.put(`/api/lists/${enc(listId)}/items/${enc(itemId)}`, body))
    },

    async deleteItem(_userKey, listId, itemId) {
      await client.delete(`/api/lists/${enc(listId)}/items/${enc(itemId)}`)
      return null
    },
  }
}
