import { AuthError } from './authErrors.js'
import { sessionStore as defaultStore } from './sessionStore.js'
import { SESSION_LIFETIME_MS } from '../config/sessionConfig.js'

// DEVELOPMENT ONLY. Never talks to a server and never creates a real account.
// It lets the sign-in, session and logout behaviour be reviewed in the browser.
//
// Outcome triggers, added to the email address before the @:
//   +suspended   login: account suspended
//   +unverified  login: email not verified
//   +ratelimit   login and registration: rate limited
//   +offline     login and registration: offline
//   +server      login and registration: server error
//   +duplicate   registration: generic failure (for example, an existing address)
// A password starting with "wrong" gives invalid credentials on login.
// Any other input succeeds.
//
// Session behaviour (mock only):
//   - A successful login saves { email, display name, expiry time } in the session store.
//     The password is never saved.
//   - getSession restores that session after a refresh.
//   - When the expiry time passes, getSession clears the session and throws SESSION_EXPIRED.

const DEFAULT_DELAY_MS = 700

function triggerFor(email) {
  const match = String(email).toLowerCase().match(/\+([a-z]+)@/)
  return match ? match[1] : null
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// The factory lets tests inject a fake store, a fake clock and zero delay.
// The app uses the default export below.
export function createMockAuthAdapter({
  store = defaultStore,
  now = () => Date.now(),
  delayMs = DEFAULT_DELAY_MS,
} = {}) {
  return {
    async getSession() {
      const saved = store.read()
      if (!saved) return null

      if (saved.expiresAt <= now()) {
        store.clear()
        throw new AuthError('SESSION_EXPIRED')
      }
      return { user: saved.user, expiresAt: saved.expiresAt }
    },

    async login({ email, password, keepSignedIn = false }) {
      await wait(delayMs)

      switch (triggerFor(email)) {
        case 'suspended':
          throw new AuthError('SUSPENDED')
        case 'unverified':
          throw new AuthError('UNVERIFIED')
        case 'ratelimit':
          throw new AuthError('RATE_LIMITED')
        case 'offline':
          throw new AuthError('OFFLINE')
        case 'server':
          throw new AuthError('SERVER_ERROR')
        default:
          break
      }
      if (String(password).startsWith('wrong')) throw new AuthError('INVALID_CREDENTIALS')

      const user = { email, fullName: String(email).split('@')[0] }
      const lifetime = keepSignedIn ? SESSION_LIFETIME_MS.keepSignedIn : SESSION_LIFETIME_MS.standard
      const expiresAt = now() + lifetime

      // The password is deliberately not passed to the store.
      store.write({ user, expiresAt })
      return { status: 'signed_in', user, expiresAt }
    },

    async logout() {
      store.clear()
    },

    async register({ email, fullName, accountType }) {
      await wait(delayMs)

      switch (triggerFor(email)) {
        case 'duplicate':
          throw new AuthError('REGISTRATION_FAILED')
        case 'ratelimit':
          throw new AuthError('RATE_LIMITED')
        case 'offline':
          throw new AuthError('OFFLINE')
        case 'server':
          throw new AuthError('SERVER_ERROR')
        default:
          break
      }
      // Registration never creates a session. The user must verify their email first.
      return { status: 'verification_sent', email, fullName, accountType }
    },

    async verifyEmail({ token }) {
      await wait(delayMs)
      if (!token) throw new AuthError('VERIFICATION_FAILED')
      return { status: 'verified' }
    },

  }
}

export const mockAuthAdapter = createMockAuthAdapter()
