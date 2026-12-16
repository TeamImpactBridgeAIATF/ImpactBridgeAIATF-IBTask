import test from 'node:test'
import assert from 'node:assert/strict'
import {
  claimTimerNotification,
  getTimerRemainingSeconds,
  isTimerComplete,
  notifyTimerCompletion,
} from '../src/lib/timerNotifications.js'

function createStorage() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
}

test('claims each timer completion once in memory and across remounts', () => {
  const storage = createStorage()
  const firstMountClaims = new Set()
  const secondMountClaims = new Set()
  const completion = {
    listId: 'list-1',
    endsAt: '2026-12-16T13:00:00.000Z',
    storageProvider: () => storage,
  }

  assert.equal(claimTimerNotification({ ...completion, claims: firstMountClaims }).shouldNotify, true)
  assert.equal(claimTimerNotification({ ...completion, claims: firstMountClaims }).shouldNotify, false)
  assert.equal(claimTimerNotification({ ...completion, claims: secondMountClaims }).shouldNotify, false)
})

test('allows notifications for a new timer completion and reports storage failures', () => {
  const storage = createStorage()
  const claims = new Set()
  const base = {
    listId: 'list-1',
    storageProvider: () => storage,
    claims,
  }

  claimTimerNotification({ ...base, endsAt: 'end-1' })
  assert.equal(claimTimerNotification({ ...base, endsAt: 'end-2' }).shouldNotify, true)

  const failure = new Error('Storage unavailable')
  const result = claimTimerNotification({
    ...base,
    listId: 'list-2',
    endsAt: 'end-3',
    storageProvider: () => { throw failure },
  })
  assert.equal(result.shouldNotify, true)
  assert.equal(result.storageError, failure)
})

test('a running countdown reaches zero and a completion emits each notification once', () => {
  const now = Date.parse('2026-12-16T13:00:00.000Z')
  const endsAt = '2026-12-16T13:00:00.000Z'
  const timer = { status: 'running', endsAt }
  const claims = new Set()
  const storage = createStorage()
  let inAppNotifications = 0
  let browserNotifications = 0

  const remaining = getTimerRemainingSeconds(endsAt, now)
  assert.equal(remaining, 0)
  assert.equal(isTimerComplete(timer, remaining), true)
  assert.equal(isTimerComplete({ status: 'paused' }, remaining), false)
  assert.equal(isTimerComplete(timer, 1), false)

  const complete = () => notifyTimerCompletion({
    listId: 'list-1',
    endsAt,
    storageProvider: () => storage,
    claims,
    notifyInApp: () => { inAppNotifications += 1 },
    notifyBrowser: () => { browserNotifications += 1 },
    onStorageError: (error) => { throw error },
  })

  assert.equal(complete(), true)
  assert.equal(complete(), false)
  assert.equal(inAppNotifications, 1)
  assert.equal(browserNotifications, 1)
})
