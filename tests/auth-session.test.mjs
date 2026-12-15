// Tests for session state, persistence, expiry and redirect safety. No install needed. Run with:
//   node --test tests/auth-session.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { AUTH_ACTIONS, AUTH_STATUS, SIGN_OUT_REASON, authReducer, initialAuthState } from '../src/context/authReducer.js'
import { getSafeReturnPath } from '../src/lib/redirect.js'
import { createSessionStore } from '../src/services/sessionStore.js'
import { createMockAuthAdapter } from '../src/services/mockAuthAdapter.js'
import { notConnectedAdapter } from '../src/services/notConnectedAdapter.js'
import { SESSION_LIFETIME_MS, SESSION_STORAGE_KEY } from '../src/config/sessionConfig.js'

// A stand-in for localStorage that records every key and value it is given.
function fakeStorage() {
  const items = new Map()
  return {
    items,
    getItem: (key) => (items.has(key) ? items.get(key) : null),
    setItem: (key, value) => items.set(key, String(value)),
    removeItem: (key) => items.delete(key),
  }
}

const user = { email: 'maya@example.com', fullName: 'maya' }

// ---------- Auth state (reducer) ----------

test('state starts in loading, so private pages are never shown before the check finishes', () => {
  assert.equal(initialAuthState.status, AUTH_STATUS.LOADING)
  assert.equal(initialAuthState.user, null)
})

test('restoring a saved session makes the user authenticated', () => {
  const state = authReducer(initialAuthState, {
    type: AUTH_ACTIONS.SESSION_RESTORED,
    user,
    expiresAt: 123,
  })
  assert.equal(state.status, AUTH_STATUS.AUTHENTICATED)
  assert.equal(state.user.email, 'maya@example.com')
  assert.equal(state.expiresAt, 123)
})

test('no saved session ends in unauthenticated without a reason', () => {
  const state = authReducer(initialAuthState, { type: AUTH_ACTIONS.NO_SESSION })
  assert.equal(state.status, AUTH_STATUS.UNAUTHENTICATED)
  assert.equal(state.reason, null)
})

test('logout clears the user and records the signed-out reason', () => {
  const signedIn = authReducer(initialAuthState, { type: AUTH_ACTIONS.SIGNED_IN, user, expiresAt: 1 })
  const signedOut = authReducer(signedIn, { type: AUTH_ACTIONS.SIGNED_OUT })
  assert.equal(signedOut.status, AUTH_STATUS.UNAUTHENTICATED)
  assert.equal(signedOut.user, null)
  assert.equal(signedOut.expiresAt, null)
  assert.equal(signedOut.reason, SIGN_OUT_REASON.SIGNED_OUT)
})

test('an expired session clears the user and records the expired reason', () => {
  const signedIn = authReducer(initialAuthState, { type: AUTH_ACTIONS.SIGNED_IN, user, expiresAt: 1 })
  const expired = authReducer(signedIn, { type: AUTH_ACTIONS.SESSION_EXPIRED })
  assert.equal(expired.status, AUTH_STATUS.UNAUTHENTICATED)
  assert.equal(expired.user, null)
  assert.equal(expired.reason, SIGN_OUT_REASON.EXPIRED)
})

test('an unknown action leaves the state unchanged', () => {
  assert.equal(authReducer(initialAuthState, { type: 'SOMETHING_ELSE' }), initialAuthState)
})

// ---------- Safe redirects ----------

test('redirects: internal destinations are kept, everything else falls back to the dashboard', () => {
  assert.equal(getSafeReturnPath('/dashboard'), '/dashboard')
  assert.equal(getSafeReturnPath('/dashboard?tab=today'), '/dashboard?tab=today')
  assert.equal(getSafeReturnPath(undefined), '/dashboard')
  assert.equal(getSafeReturnPath(42), '/dashboard')
  assert.equal(getSafeReturnPath('https://evil.example'), '/dashboard')
  assert.equal(getSafeReturnPath('//evil.example'), '/dashboard')
  assert.equal(getSafeReturnPath('/\\evil.example'), '/dashboard')
  assert.equal(getSafeReturnPath('dashboard'), '/dashboard')
})

test('redirects never send a signed-in user back to a sign-in page', () => {
  assert.equal(getSafeReturnPath('/login'), '/dashboard')
  assert.equal(getSafeReturnPath('/register/individual'), '/dashboard')
  assert.equal(getSafeReturnPath('/login?x=1'), '/dashboard')
})

// ---------- Session store ----------

test('session store: write then read returns the same user and expiry', () => {
  const store = createSessionStore({ storage: fakeStorage() })
  store.write({ user, expiresAt: 999 })
  assert.deepEqual(store.read(), { user, expiresAt: 999 })
})

test('session store: a password passed in is never written to storage', () => {
  const storage = fakeStorage()
  const store = createSessionStore({ storage })
  store.write({ user: { ...user, password: 'SuperSecret123' }, expiresAt: 999, password: 'SuperSecret123' })

  const raw = storage.items.get(SESSION_STORAGE_KEY)
  assert.ok(raw, 'a session should be stored')
  assert.ok(!raw.includes('SuperSecret123'), 'the password must not appear in storage')
  assert.ok(!/password/i.test(raw), 'no password field may be stored')
})

test('session store: corrupted data is discarded and treated as signed out', () => {
  const storage = fakeStorage()
  storage.setItem(SESSION_STORAGE_KEY, '{not valid json')
  const store = createSessionStore({ storage })
  assert.equal(store.read(), null)
  assert.equal(storage.items.has(SESSION_STORAGE_KEY), false, 'corrupted data should be removed')
})

test('session store: data with the wrong shape is discarded', () => {
  const storage = fakeStorage()
  storage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ version: 99, user: {}, expiresAt: 'soon' }))
  assert.equal(createSessionStore({ storage }).read(), null)
  assert.equal(storage.items.has(SESSION_STORAGE_KEY), false)
})

test('session store: a blocked storage does not crash the app', () => {
  const blocked = {
    getItem() {
      throw new Error('blocked')
    },
    setItem() {
      throw new Error('blocked')
    },
    removeItem() {
      throw new Error('blocked')
    },
  }
  const store = createSessionStore({ storage: blocked })
  assert.doesNotThrow(() => store.write({ user, expiresAt: 1 }))
  assert.equal(store.read(), null)
  assert.doesNotThrow(() => store.clear())
})

test('session store: clear removes the saved session', () => {
  const store = createSessionStore({ storage: fakeStorage() })
  store.write({ user, expiresAt: 999 })
  store.clear()
  assert.equal(store.read(), null)
})

// ---------- Mock adapter session behaviour ----------

function makeMock(start = 1_000_000) {
  let clock = start
  const store = createSessionStore({ storage: fakeStorage() })
  const adapter = createMockAuthAdapter({ store, now: () => clock, delayMs: 0 })
  return {
    adapter,
    store,
    advance(ms) {
      clock += ms
    },
  }
}

test('mock login saves a session, and getSession restores it (survives a refresh)', async () => {
  const { adapter } = makeMock()
  const result = await adapter.login({ email: 'maya@example.com', password: 'longenough1', keepSignedIn: false })
  assert.equal(result.status, 'signed_in')

  // A "refresh" is simulated by asking the adapter again, as the app does on page load.
  const restored = await adapter.getSession()
  assert.equal(restored.user.email, 'maya@example.com')
})

test('keep me signed in gives a longer session than the standard one', async () => {
  const short = makeMock()
  const long = makeMock()
  const a = await short.adapter.login({ email: 'a@example.com', password: 'longenough1', keepSignedIn: false })
  const b = await long.adapter.login({ email: 'a@example.com', password: 'longenough1', keepSignedIn: true })
  assert.equal(a.expiresAt - 1_000_000, SESSION_LIFETIME_MS.standard)
  assert.equal(b.expiresAt - 1_000_000, SESSION_LIFETIME_MS.keepSignedIn)
  assert.ok(b.expiresAt > a.expiresAt)
})

test('an expired session throws SESSION_EXPIRED and is removed', async () => {
  const { adapter, store, advance } = makeMock()
  await adapter.login({ email: 'maya@example.com', password: 'longenough1', keepSignedIn: false })
  advance(SESSION_LIFETIME_MS.standard + 1)

  await assert.rejects(() => adapter.getSession(), { code: 'SESSION_EXPIRED' })
  assert.equal(store.read(), null, 'the expired session should be cleared')
})

test('logout clears the saved session, so a refresh does not restore it', async () => {
  const { adapter } = makeMock()
  await adapter.login({ email: 'maya@example.com', password: 'longenough1', keepSignedIn: false })
  await adapter.logout()
  assert.equal(await adapter.getSession(), null)
})

test('a failed login saves nothing', async () => {
  const { adapter } = makeMock()
  await assert.rejects(
    () => adapter.login({ email: 'maya@example.com', password: 'wrongpassword', keepSignedIn: false }),
    { code: 'INVALID_CREDENTIALS' }
  )
  assert.equal(await adapter.getSession(), null)
})

// ---------- Real-mode default ----------

test('not-connected mode never has a session and logout is safe to call', async () => {
  assert.equal(await notConnectedAdapter.getSession(), null)
  await assert.doesNotReject(() => notConnectedAdapter.logout())
})
