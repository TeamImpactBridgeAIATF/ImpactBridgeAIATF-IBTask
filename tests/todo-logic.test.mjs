// Tests for lists, items, filters, validation, the development store and the API layer. No install needed:
//   node --test tests/todo-logic.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { filterItems, sortItems, summariseItems } from '../src/lib/listStats.js'
import { getItemTextError, getListNameError } from '../src/lib/todoValidation.js'
import { ApiError, createApiClient } from '../src/services/api/apiClient.js'
import { createDevDataAdapter, DEV_DATA_KEY } from '../src/services/data/devDataAdapter.js'
import { createApiDataAdapter } from '../src/services/data/apiDataAdapter.js'

const item = (overrides) => ({
  id: 'i',
  listId: 'l',
  text: 'Task',
  isDone: false,
  position: 0,
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

function fakeStorage() {
  const items = new Map()
  return {
    items,
    getItem: (key) => (items.has(key) ? items.get(key) : null),
    setItem: (key, value) => items.set(key, String(value)),
    removeItem: (key) => items.delete(key),
  }
}

// ---------- Counts, ordering and filters ----------

test('summary counts open, done and progress', () => {
  const summary = summariseItems([item({ isDone: true }), item({}), item({})])
  assert.deepEqual(summary, { total: 3, done: 1, open: 2, progress: 33 })
  assert.deepEqual(summariseItems([]), { total: 0, done: 0, open: 0, progress: 0 })
})

test('sorting puts open items first, then completed, each in position order', () => {
  const sorted = sortItems([
    item({ id: 'done-first', isDone: true, position: 0 }),
    item({ id: 'open-later', position: 2 }),
    item({ id: 'open-early', position: 1 }),
  ])
  assert.deepEqual(
    sorted.map((entry) => entry.id),
    ['open-early', 'open-later', 'done-first']
  )
})

test('filters show all, open or done items', () => {
  const items = [item({ id: 'a' }), item({ id: 'b', isDone: true })]
  assert.equal(filterItems(items, 'all').length, 2)
  assert.deepEqual(
    filterItems(items, 'open').map((entry) => entry.id),
    ['a']
  )
  assert.deepEqual(
    filterItems(items, 'done').map((entry) => entry.id),
    ['b']
  )
})

// ---------- Validation ----------

test('list names: required and at most 120 characters', () => {
  assert.equal(getListNameError('   '), 'Enter a list name')
  assert.equal(getListNameError('Groceries'), '')
  assert.match(getListNameError('x'.repeat(121)), /120/)
})

test('item text: required and at most 500 characters', () => {
  assert.equal(getItemTextError(''), 'Enter what you need to do')
  assert.equal(getItemTextError('Buy milk'), '')
  assert.match(getItemTextError('x'.repeat(501)), /500/)
})

// ---------- API client ----------

function fakeResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => {
      if (body === undefined) throw new Error('no body')
      return body
    },
  }
}

test('api client: sends cookies and JSON, and returns the parsed body', async () => {
  let seen
  const client = createApiClient({
    baseUrl: 'https://api.test',
    fetchImpl: async (url, options) => {
      seen = { url, options }
      return fakeResponse(200, { id: 1 })
    },
  })
  const result = await client.post('/api/lists', { name: 'Work' })
  assert.deepEqual(result, { id: 1 })
  assert.equal(seen.url, 'https://api.test/api/lists')
  assert.equal(seen.options.credentials, 'include')
  assert.equal(seen.options.method, 'POST')
  assert.equal(seen.options.body, JSON.stringify({ name: 'Work' }))
})

test('api client: error bodies become ApiError with the backend code and message', async () => {
  const client = createApiClient({
    baseUrl: 'https://api.test',
    fetchImpl: async () => fakeResponse(422, { error: { code: 'LIST_NAME_TAKEN', message: 'Name in use' } }),
  })
  await assert.rejects(() => client.post('/api/lists', {}), (error) => {
    assert.ok(error instanceof ApiError)
    assert.equal(error.status, 422)
    assert.equal(error.code, 'LIST_NAME_TAKEN')
    assert.equal(error.message, 'Name in use')
    return true
  })
})

test('api client: status codes without a body get friendly default messages', async () => {
  const client = createApiClient({ baseUrl: 'https://api.test', fetchImpl: async () => fakeResponse(401) })
  await assert.rejects(() => client.get('/api/lists'), { code: 'UNAUTHENTICATED', status: 401 })
})

test('api client: a network failure becomes OFFLINE', async () => {
  const client = createApiClient({
    baseUrl: 'https://api.test',
    fetchImpl: async () => {
      throw new TypeError('network down')
    },
  })
  await assert.rejects(() => client.get('/api/lists'), { code: 'OFFLINE' })
})

test('api client: without a backend address it refuses to send requests', async () => {
  let called = false
  const client = createApiClient({
    baseUrl: '',
    fetchImpl: async () => {
      called = true
      return fakeResponse(200, [])
    },
  })
  await assert.rejects(() => client.get('/api/lists'), { code: 'NOT_CONFIGURED' })
  assert.equal(called, false)
})

test('api client: 204 responses return null', async () => {
  const client = createApiClient({ baseUrl: 'https://api.test', fetchImpl: async () => fakeResponse(204) })
  assert.equal(await client.delete('/api/items/1'), null)
})

// ---------- Development store ----------

test('dev store: create, rename and count lists and items', async () => {
  const dev = createDevDataAdapter({ storage: fakeStorage(), delayMs: 0 })
  const list = await dev.createList('maya@example.com', '  Groceries  ')
  assert.equal(list.name, 'Groceries')

  await dev.createItem('maya@example.com', list.id, 'Milk')
  const second = await dev.createItem('maya@example.com', list.id, 'Bread')
  await dev.updateItem('maya@example.com', list.id, second.id, { isDone: true })
  await dev.renameList('maya@example.com', list.id, 'Shopping')

  const lists = await dev.listLists('maya@example.com')
  assert.equal(lists[0].name, 'Shopping')
  assert.deepEqual(lists[0].counts, { total: 2, done: 1, open: 1, progress: 50 })
})

test('dev store: items are numbered in order and list items keep that order', async () => {
  const dev = createDevDataAdapter({ storage: fakeStorage(), delayMs: 0 })
  const list = await dev.createList('a@example.com', 'L')
  await dev.createItem('a@example.com', list.id, 'first')
  await dev.createItem('a@example.com', list.id, 'second')
  const items = await dev.listItems('a@example.com', list.id)
  assert.deepEqual(
    items.map((entry) => entry.text),
    ['first', 'second']
  )
  assert.deepEqual(
    items.map((entry) => entry.position),
    [0, 1]
  )
})

test('dev store: users cannot see or change each other\'s lists and items', async () => {
  const dev = createDevDataAdapter({ storage: fakeStorage(), delayMs: 0 })
  const mine = await dev.createList('maya@example.com', 'Private')
  const myItem = await dev.createItem('maya@example.com', mine.id, 'Secret')

  assert.deepEqual(await dev.listLists('sam@example.com'), [])
  await assert.rejects(() => dev.getList('sam@example.com', mine.id), { status: 404 })
  await assert.rejects(() => dev.listItems('sam@example.com', mine.id), { status: 404 })
  await assert.rejects(() => dev.updateItem('sam@example.com', mine.id, myItem.id, { isDone: true }), { status: 404 })
  await assert.rejects(() => dev.deleteItem('sam@example.com', mine.id, myItem.id), { status: 404 })
  await assert.rejects(() => dev.renameList('sam@example.com', mine.id, 'Hacked'), { status: 404 })
})

test('dev store: deleting a list also deletes its items', async () => {
  const storage = fakeStorage()
  const dev = createDevDataAdapter({ storage, delayMs: 0 })
  const list = await dev.createList('a@example.com', 'Temp')
  await dev.createItem('a@example.com', list.id, 'gone soon')
  await dev.deleteList('a@example.com', list.id)

  const saved = JSON.parse(storage.items.get(DEV_DATA_KEY))
  assert.equal(saved['a@example.com'].lists.length, 0)
  assert.equal(saved['a@example.com'].items.length, 0)
})

test('dev store: validation rejects empty names and text', async () => {
  const dev = createDevDataAdapter({ storage: fakeStorage(), delayMs: 0 })
  await assert.rejects(() => dev.createList('a@example.com', '   '), { status: 422, code: 'VALIDATION' })
  const list = await dev.createList('a@example.com', 'OK')
  await assert.rejects(() => dev.createItem('a@example.com', list.id, ''), { code: 'VALIDATION' })
})

test('dev store: no passwords or secrets are written to storage', async () => {
  const storage = fakeStorage()
  const dev = createDevDataAdapter({ storage, delayMs: 0 })
  await dev.createList('a@example.com', 'Plans')
  const raw = storage.items.get(DEV_DATA_KEY)
  assert.ok(!/password|token|secret/i.test(raw))
})

test('dev store: corrupted storage is treated as empty instead of crashing', async () => {
  const storage = fakeStorage()
  storage.setItem(DEV_DATA_KEY, '{broken')
  const dev = createDevDataAdapter({ storage, delayMs: 0 })
  assert.deepEqual(await dev.listLists('a@example.com'), [])
})

test('dev store: no user means no data access', async () => {
  const dev = createDevDataAdapter({ storage: fakeStorage(), delayMs: 0 })
  await assert.rejects(() => dev.listLists(null), { status: 401, code: 'UNAUTHENTICATED' })
})

// ---------- Backend adapter (matches the server's /openapi.json) ----------

test('backend adapter: lists get counts from the items endpoint, with snake_case fields converted', async () => {
  const client = {
    get: async (path) => {
      if (path === '/api/lists') return [{ id: 7, name: 'Work', created_at: 'a', updated_at: 'b', open_items_count: 1 }]
      if (path === '/api/lists/7/items')
        return { items: [], total_count: 2, done_count: 1, pending_count: 1 }
      throw new Error('unexpected ' + path)
    },
  }
  const [list] = await createApiDataAdapter(client).listLists()
  assert.equal(list.id, '7')
  assert.equal(list.createdAt, 'a')
  assert.deepEqual(list.counts, { total: 2, done: 1, open: 1, progress: 50 })
})

test('backend adapter: list detail uses its items for counts and item fields are converted', async () => {
  const client = {
    get: async () => ({
      id: 7,
      name: 'Work',
      created_at: 'a',
      updated_at: 'b',
      items: [{ id: 1, list_id: 7, text: 'Email Ana', is_done: true, position: 0, created_at: 'c', updated_at: 'd' }],
    }),
  }
  const detail = await createApiDataAdapter(client).getList(null, '7')
  assert.deepEqual(detail.counts, { total: 1, done: 1, open: 0, progress: 100 })
  const items = await createApiDataAdapter({ get: async () => ({ items: [{ id: 1, list_id: 7, text: 'x', is_done: false, position: 2, created_at: 'c', updated_at: 'd' }], total_count: 1, done_count: 0, pending_count: 1 }) }).listItems(null, '7')
  assert.equal(items[0].listId, '7')
  assert.equal(items[0].position, 2)
})

test('backend adapter: sends the proposed paths and snake_case bodies (items nested under their list)', async () => {
  const sent = []
  const client = {
    post: async (path, body) => {
      sent.push(['POST', path, body])
      return { id: 3, name: body.name ?? 'x', list_id: 9, text: body.text ?? '', is_done: false, position: 0 }
    },
    put: async (path, body) => {
      sent.push(['PUT', path, body])
      return { id: 3, list_id: 9, text: 'x', is_done: body.is_done ?? false, position: 0 }
    },
    delete: async (path) => {
      sent.push(['DELETE', path])
      return null
    },
  }
  const api = createApiDataAdapter(client)
  await api.createList(null, 'Work')
  await api.createItem(null, '9', 'Milk')
  await api.updateItem(null, '9', '3', { isDone: true })
  await api.deleteItem(null, '9', '3')

  assert.deepEqual(sent, [
    ['POST', '/api/lists', { name: 'Work' }],
    ['POST', '/api/lists/9/items', { text: 'Milk' }],
    ['PUT', '/api/lists/9/items/3', { is_done: true }],
    ['DELETE', '/api/lists/9/items/3'],
  ])
})
