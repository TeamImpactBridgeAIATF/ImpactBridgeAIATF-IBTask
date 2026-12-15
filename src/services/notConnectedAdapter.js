import { AuthError } from './authErrors.js'

// Real-mode default until the backend team connects the service.
// It makes no network requests and never reports a successful sign-in.
// getSession returns null, so nobody is ever signed in in this mode.
export const notConnectedAdapter = {
  async getSession() {
    return null
  },
  async login() {
    throw new AuthError('NOT_CONNECTED')
  },
  async register() {
    throw new AuthError('NOT_CONNECTED')
  },
  async verifyEmail() {
    throw new AuthError('NOT_CONNECTED')
  },
  async logout() {
    // Nothing to clear: no session can exist in this mode.
  },
}

