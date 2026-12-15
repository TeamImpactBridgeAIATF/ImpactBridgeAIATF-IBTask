import { ApiError } from './api/apiClient.js'
import { AuthError } from './authErrors.js'

// Real sign-in against the backend. Endpoints and fields come from the server's /openapi.json.
//
// The server keeps the session in an HTTP-only cookie (its TokenResponse uses token_type "cookie").
// The browser stores and sends that cookie itself, because apiClient uses credentials: 'include'.
// This adapter never sees, stores or sends a token.
//
// Error codes are inferred from the HTTP status and message, because the server's error wording is not
// documented. The 403 mapping in particular must be checked against the server's real messages.

// Turns an ApiError into the AuthError codes that authErrors.js shows to the user.
function toAuthError(error, context) {
  if (!(error instanceof ApiError)) return new AuthError('SERVER_ERROR')
  if (error.code === 'OFFLINE') return new AuthError('OFFLINE')
  if (error.status === 429) return new AuthError('RATE_LIMITED')
  if (error.status >= 500) return new AuthError('SERVER_ERROR')

  if (context === 'login') {
    if (error.status === 401) return new AuthError('INVALID_CREDENTIALS')
    if (error.status === 403 && /verif/i.test(error.message)) return new AuthError('UNVERIFIED')
    if (error.status === 403) return new AuthError('SUSPENDED')
    return new AuthError('SERVER_ERROR')
  }

  // Registration: the server does not say whether an address is already taken, and neither do we.
  return new AuthError('REGISTRATION_FAILED')
}

export function createBackendAuthAdapter(client) {
  return {
    // Used on page load. A 401 means nobody is signed in, which is normal and not an error.
    async getSession() {
      try {
        const user = await client.get('/api/auth/me')
        return { user: { email: user.email, fullName: user.name }, expiresAt: null }
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null
        throw toAuthError(error, 'session')
      }
    },

    // The server's session cookie lasts as long as the server decides, so expiresAt is null here.
    async login({ email, password }) {
      try {
        const body = await client.post('/api/auth/login', { email, password })
        return { status: 'signed_in', user: { email: body.email, fullName: body.name }, expiresAt: null }
      } catch (error) {
        throw toAuthError(error, 'login')
      }
    },

    // The server's RegisterRequest takes name, email and password only. The account type is not sent.
    async register({ fullName, email, password }) {
      try {
        await client.post('/api/auth/register', { name: fullName, email, password })
        return { status: 'verification_sent', email }
      } catch (error) {
        throw toAuthError(error, 'register')
      }
    },

    async verifyEmail({ token }) {
      try {
        await client.post('/api/auth/verify-email', { token })
        return { status: 'verified' }
      } catch (error) {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          throw new AuthError('VERIFICATION_FAILED')
        }
        throw toAuthError(error, 'verify')
      }
    },

    // Asks the server to end the session. The caller clears the local state either way.
    async logout() {
      await client.post('/api/auth/logout')
    },
  }
}
