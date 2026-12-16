// Error codes used by every auth adapter, and the user-facing copy for each.
// Copy comes from the Figma frames and the journey atlas.
// Lines marked [inferred] are not verbatim from the design. Check them against the frames.

export class AuthError extends Error {
  constructor(code, message) {
    super(message ?? code)
    this.name = 'AuthError'
    this.code = code
  }
}

const LOGIN_MESSAGES = {
  INVALID_CREDENTIALS: { tone: 'error', text: 'Invalid email or password' },
  UNVERIFIED: { tone: 'warning', text: 'Please verify your email address before logging in.' },
  // [inferred] Body text for the suspended state is not verbatim from the design. Check against the frame.
  SUSPENDED: { tone: 'error', text: 'This account has been suspended. Contact support for help.' },
  RATE_LIMITED: { tone: 'error', text: 'Too many attempts. Please try again later.' },
  OFFLINE: { tone: 'error', text: "You're offline. Check your connection and try logging in." },
  SERVER_ERROR: { tone: 'error', text: "IBTask couldn't log you in. Try again in a moment." },
  NOT_CONNECTED: { tone: 'warning', text: "Sign-in isn't available yet. The IBTask service is not connected in this build." },
}

const REGISTER_MESSAGES = {
  // One generic message for every rejected registration, including duplicate email.
  // This avoids revealing whether an address already has an account.
  REGISTRATION_FAILED: {
    tone: 'error',
    text: "We couldn't complete registration. Please check your details and try again.",
  },
  RATE_LIMITED: { tone: 'error', text: 'Registration is temporarily limited. Try again when it is available.' },
  OFFLINE: { tone: 'error', text: "You're offline. Reconnect and try creating your account." },
  SERVER_ERROR: { tone: 'error', text: "IBTask couldn't create your account right now. Try again." },
  NOT_CONNECTED: {
    tone: 'warning',
    text: "Registration isn't available yet. The IBTask service is not connected in this build.",
  },
}

const VERIFY_EMAIL_MESSAGES = {
  VERIFICATION_FAILED: {
    tone: 'error',
    text: 'This verification link is invalid or has expired. Request a new verification email.',
  },
  OFFLINE: { tone: 'error', text: "You're offline. Reconnect and try verifying your email again." },
  SERVER_ERROR: { tone: 'error', text: "IBTask couldn't verify your email right now. Try again in a moment." },
}

const ACCOUNT_MESSAGES = {
  PASSWORD_RESET_FAILED: {
    tone: 'error',
    text: 'We could not send a password reset email. Check the address and try again.',
  },
  PASSWORD_CHANGE_FAILED: { tone: 'error', text: 'We could not update your password. Try again.' },
  OAUTH_FAILED: { tone: 'error', text: 'Social sign-in could not be started. Try again.' },
  ACCOUNT_DELETE_FAILED: { tone: 'error', text: 'We could not delete your account. Try again.' },
}

const FALLBACK = { tone: 'error', text: 'Something went wrong. Please try again.' }

// context: 'login', 'register', 'verify' or 'account'. Returns { tone, text } for the Alert component.
export function getAuthErrorMessage(error, context) {
  const code = error instanceof AuthError ? error.code : 'UNKNOWN'
  const table =
    context === 'register'
      ? REGISTER_MESSAGES
      : context === 'verify'
        ? VERIFY_EMAIL_MESSAGES
        : context === 'account'
          ? ACCOUNT_MESSAGES
          : LOGIN_MESSAGES
  return table[code] ?? FALLBACK
}
