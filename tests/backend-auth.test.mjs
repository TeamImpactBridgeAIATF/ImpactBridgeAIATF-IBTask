// Tests for the backend sign-in adapter and FastAPI error reading. No install needed:
//   node --test tests/backend-auth.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { createApiClient } from '../src/services/api/apiClient.js'
import { createBackendAuthAdapter } from '../src/services/backendAuthAdapter.js'

function respond(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => {
      if (body === undefined) throw new Error('no body')
      return body
    },
  }
}

function adapterWith(handler) {
  const client = createApiClient({ baseUrl: 'https://api.test', fetchImpl: handler })
  return createBackendAuthAdapter(client)
}

test('login posts credentials and maps the user from the server response', async () => {
  let sent
  const auth = adapterWith(async (url, options) => {
    sent = { url, options }
    return respond(200, { token_type: 'cookie', user_id: '1', email: 'maya@example.com', name: 'Maya', role: 'user' })
  })
  const result = await auth.login({ email: 'maya@example.com', password: 'longenough1' })
  assert.equal(sent.url, 'https://api.test/api/auth/login')
  assert.equal(sent.options.credentials, 'include')
  assert.deepEqual(JSON.parse(sent.options.body), { email: 'maya@example.com', password: 'longenough1' })
  assert.deepEqual(result.user, { email: 'maya@example.com', fullName: 'Maya' })
})

test('login with wrong credentials (401) becomes INVALID_CREDENTIALS', async () => {
  const auth = adapterWith(async () => respond(401, { detail: 'Incorrect email or password' }))
  await assert.rejects(() => auth.login({ email: 'x@y.co', password: 'nope' }), { code: 'INVALID_CREDENTIALS' })
})

test('login with an unverified account (403 mentioning verification) becomes UNVERIFIED', async () => {
  const auth = adapterWith(async () => respond(403, { detail: 'Please verify your email first' }))
  await assert.rejects(() => auth.login({ email: 'x@y.co', password: 'longenough1' }), { code: 'UNVERIFIED' })
})

test('login with a server outage becomes SERVER_ERROR and no network becomes OFFLINE', async () => {
  const down = adapterWith(async () => respond(503, { detail: 'down' }))
  await assert.rejects(() => down.login({ email: 'x@y.co', password: 'longenough1' }), { code: 'SERVER_ERROR' })
  const offline = adapterWith(async () => {
    throw new TypeError('network')
  })
  await assert.rejects(() => offline.login({ email: 'x@y.co', password: 'longenough1' }), { code: 'OFFLINE' })
})

test('getSession returns the current user, or null when nobody is signed in (401 is normal)', async () => {
  const signedIn = adapterWith(async () => respond(200, { id: '1', email: 'maya@example.com', name: 'Maya' }))
  assert.deepEqual(await signedIn.getSession(), {
    user: { email: 'maya@example.com', fullName: 'Maya' },
    expiresAt: null,
  })
  const signedOut = adapterWith(async () => respond(401, { detail: 'Could not validate credentials' }))
  assert.equal(await signedOut.getSession(), null)
})

test('register sends name, email and password (not the account type) and reports verification pending', async () => {
  let body
  const auth = adapterWith(async (url, options) => {
    body = JSON.parse(options.body)
    return respond(201, { message: 'Verification email sent' })
  })
  const result = await auth.register({ fullName: 'Maya', email: 'maya@example.com', password: 'longenough1', accountType: 'individual' })
  assert.deepEqual(body, { name: 'Maya', email: 'maya@example.com', password: 'longenough1' })
  assert.deepEqual(result, { status: 'verification_sent', email: 'maya@example.com' })
})

test('logout posts to the server', async () => {
  let path
  const auth = adapterWith(async (url) => {
    path = url
    return respond(200, { message: 'ok' })
  })
  await auth.logout()
  assert.equal(path, 'https://api.test/api/auth/logout')
})

test('FastAPI "detail" text is used as the error message', async () => {
  const client = createApiClient({
    baseUrl: 'https://api.test',
    fetchImpl: async () => respond(409, { detail: 'Email already in use' }),
  })
  await assert.rejects(() => client.post('/api/auth/register', {}), { status: 409, message: 'Email already in use' })
})

test('FastAPI validation errors are joined into one readable message', async () => {
  const client = createApiClient({
    baseUrl: 'https://api.test',
    fetchImpl: async () =>
      respond(422, { detail: [{ msg: 'Field required' }, { msg: 'value is not a valid email address' }] }),
  })
  await assert.rejects(() => client.post('/api/auth/login', {}), (error) => {
    assert.equal(error.code, 'VALIDATION')
    assert.equal(error.message, 'Field required. value is not a valid email address')
    return true
  })
})

test('a 401 always shows the friendly session message, not the server technical text', async () => {
  const client = createApiClient({
    baseUrl: 'https://api.test',
    fetchImpl: async () => respond(401, { detail: 'Could not validate credentials' }),
  })
  await assert.rejects(() => client.get('/api/lists'), {
    code: 'UNAUTHENTICATED',
    message: 'Your session has ended. Log in again.',
  })
})
