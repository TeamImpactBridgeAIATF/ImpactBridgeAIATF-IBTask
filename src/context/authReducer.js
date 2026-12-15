// Pure authentication state logic. It has no React imports, so the rules can be tested directly.
//
// The state describes who is signed in:
//   status: 'loading'         we are still checking for a saved session (show a loading screen)
//   status: 'authenticated'   a user is signed in (user and expiresAt are set)
//   status: 'unauthenticated' nobody is signed in. reason says why ('signed-out', 'expired', or null)

export const AUTH_STATUS = {
  LOADING: 'loading',
  AUTHENTICATED: 'authenticated',
  UNAUTHENTICATED: 'unauthenticated',
}

export const SIGN_OUT_REASON = {
  SIGNED_OUT: 'signed-out',
  EXPIRED: 'expired',
}

export const AUTH_ACTIONS = {
  SESSION_RESTORED: 'SESSION_RESTORED', // a saved session was found on page load
  NO_SESSION: 'NO_SESSION', // no saved session on page load
  SIGNED_IN: 'SIGNED_IN', // the user just logged in
  SIGNED_OUT: 'SIGNED_OUT', // the user logged out
  SESSION_EXPIRED: 'SESSION_EXPIRED', // the session ran out of time
}

export const initialAuthState = {
  status: AUTH_STATUS.LOADING,
  user: null,
  expiresAt: null,
  reason: null,
}

function signedOut(reason) {
  return { status: AUTH_STATUS.UNAUTHENTICATED, user: null, expiresAt: null, reason }
}

export function authReducer(state, action) {
  switch (action.type) {
    case AUTH_ACTIONS.SESSION_RESTORED:
    case AUTH_ACTIONS.SIGNED_IN:
      return {
        status: AUTH_STATUS.AUTHENTICATED,
        user: action.user,
        expiresAt: action.expiresAt,
        reason: null,
      }
    case AUTH_ACTIONS.NO_SESSION:
      return signedOut(null)
    case AUTH_ACTIONS.SIGNED_OUT:
      return signedOut(SIGN_OUT_REASON.SIGNED_OUT)
    case AUTH_ACTIONS.SESSION_EXPIRED:
      return signedOut(SIGN_OUT_REASON.EXPIRED)
    default:
      return state
  }
}
