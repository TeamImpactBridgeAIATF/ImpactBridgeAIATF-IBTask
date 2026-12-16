import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import Checkbox from '../components/ui/Checkbox.jsx'
import PasswordField from '../components/ui/PasswordField.jsx'
import TextField from '../components/ui/TextField.jsx'
import { AuthHeader, AuthLayout } from '../components/auth/AuthLayout.jsx'
import { SIGN_OUT_REASON } from '../context/authReducer.js'
import { useAuth } from '../hooks/useAuth.js'
import { getAuthErrorMessage } from '../services/authErrors.js'
import { authService } from '../services/authService.js'
import { getEmailError, getRequiredPasswordError } from '../lib/validation.js'

// Notices shown when a visitor is sent here by a protected page or after logging out.
const NOTICES = {
  [SIGN_OUT_REASON.EXPIRED]: { tone: 'warning', text: 'Your session has expired. Log in again to continue.' },
  [SIGN_OUT_REASON.SIGNED_OUT]: { tone: 'success', text: "You've been logged out successfully." },
  'password-reset': { tone: 'success', text: 'Your password has been updated. Sign in with your new password.' },
}

export default function LoginPage() {
  const { signIn } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [keepSignedIn, setKeepSignedIn] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formAlert, setFormAlert] = useState(null)

  const notice = NOTICES[location.state?.reason ?? location.state?.notice]

  async function handleOAuth(provider) {
    try {
      await authService.signInWithOAuth(provider)
    } catch (error) {
      setFormAlert(getAuthErrorMessage(error, 'account'))
    }
  }

  // Field errors appear after the first submit, then update as the user types.
  const errors = submitted
    ? { email: getEmailError(email), password: getRequiredPasswordError(password) }
    : { email: '', password: '' }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    setSubmitted(true)
    setFormAlert(null)

    const next = { email: getEmailError(email), password: getRequiredPasswordError(password) }
    if (next.email || next.password) {
      document.getElementById(next.email ? 'login-email' : 'login-password')?.focus()
      return
    }

    setSubmitting(true)
    try {
      await signIn({ email: email.trim(), password, keepSignedIn })
      // On success the GuestRoute redirects the user to their destination. Nothing else is needed here.
    } catch (error) {
      setFormAlert(getAuthErrorMessage(error, 'login'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <AuthHeader
        eyebrow="Access your workspace"
        title="Welcome back"
        description="Log in to IBTask and pick up where you left off."
      />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {formAlert ? (
          <Alert tone={formAlert.tone}>{formAlert.text}</Alert>
        ) : (
          notice && <Alert tone={notice.tone}>{notice.text}</Alert>
        )}

        <TextField
          id="login-email"
          label="Email address"
          required
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />

        <PasswordField
          id="login-password"
          label="Password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />

        <div className="flex items-center justify-between gap-4">
          <Checkbox
            checked={keepSignedIn}
            onChange={(event) => setKeepSignedIn(event.target.checked)}
            label="Keep me signed in"
          />
          <Link to="/forgot-password" className="shrink-0 text-body-sm font-medium text-link underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" loading={submitting} className="w-full">
          {submitting ? 'Signing in…' : 'Log in'}
        </Button>

        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" type="button" onClick={() => handleOAuth('google')}>
            Continue with Google
          </Button>
          <Button variant="secondary" type="button" onClick={() => handleOAuth('github')}>
            Continue with GitHub
          </Button>
        </div>

        <p className="text-center text-body-sm text-ink-secondary">
          New to IBTask?{' '}
          <Link to="/register" className="font-medium text-link underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
