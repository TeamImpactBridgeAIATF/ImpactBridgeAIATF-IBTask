// Saves the MOCK session in the browser, so a page refresh keeps the user signed in.
//
// Safety rules:
//   1. Only the user's email, display name and expiry time are ever written.
//      Passwords, tokens and other secrets are never stored here.
//   2. Corrupted or unrecognised data is deleted, and the user is treated as signed out.
//   3. If the browser blocks localStorage, the session is kept in memory instead.
//      It then does not survive a refresh, but the app keeps working.
//
// A real backend session must NOT be stored like this. See docs/AUTHENTICATION.md.
import { SESSION_STORAGE_KEY } from '../config/sessionConfig.js'

const SESSION_VERSION = 1

// A simple stand-in for localStorage, used when the browser blocks it or when running tests.
function createMemoryStorage() {
  const items = new Map()
  return {
    getItem: (key) => (items.has(key) ? items.get(key) : null),
    setItem: (key, value) => {
      items.set(key, String(value))
    },
    removeItem: (key) => {
      items.delete(key)
    },
  }
}

function pickStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage
  } catch {
    // Some privacy settings throw when localStorage is touched. Fall back to memory below.
  }
  return createMemoryStorage()
}

function isValidSession(data) {
  return Boolean(
    data &&
      data.version === SESSION_VERSION &&
      data.user &&
      typeof data.user.email === 'string' &&
      typeof data.user.fullName === 'string' &&
      Number.isFinite(data.expiresAt)
  )
}

export function createSessionStore({ storage = pickStorage(), key = SESSION_STORAGE_KEY } = {}) {
  function clear() {
    try {
      storage.removeItem(key)
    } catch {
      // Nothing more we can do if storage is unavailable.
    }
  }

  return {
    // Returns { user, expiresAt } or null.
    read() {
      let raw = null
      try {
        raw = storage.getItem(key)
      } catch {
        return null
      }
      if (!raw) return null

      let data = null
      try {
        data = JSON.parse(raw)
      } catch {
        data = null
      }

      if (!isValidSession(data)) {
        clear()
        return null
      }
      return { user: { email: data.user.email, fullName: data.user.fullName }, expiresAt: data.expiresAt }
    },

    // Writes only the fields we allow, even if the caller passes more.
    write({ user, expiresAt }) {
      const data = {
        version: SESSION_VERSION,
        user: { email: user.email, fullName: user.fullName },
        expiresAt,
      }
      try {
        storage.setItem(key, JSON.stringify(data))
      } catch {
        // Storage is full or blocked. The session will not survive a refresh.
      }
    },

    clear,
  }
}

export const sessionStore = createSessionStore()
