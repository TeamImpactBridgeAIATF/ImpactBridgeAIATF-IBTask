import { useState } from 'react'
import { Link } from 'react-router'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import TextField from '../components/ui/TextField.jsx'
import { AuthHeader, AuthLayout } from '../components/auth/AuthLayout.jsx'
import { getEmailError } from '../lib/validation.js'
import { getAuthErrorMessage } from '../services/authErrors.js'
import { authService } from '../services/authService.js'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const [sent, setSent] = useState(false)
  const emailError = submitted ? getEmailError(email) : ''

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    setError(null)
    if (getEmailError(email)) return

    setSending(true)
    try {
      await authService.requestPasswordReset(email.trim())
      setSent(true)
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError, 'account'))
    } finally {
      setSending(false)
    }
  }

  return (
    <AuthLayout>
      <AuthHeader
        eyebrow="Account recovery"
        title="Reset your password"
        description="We'll email a secure link to choose a new password."
      />
      {sent ? (
        <div className="flex flex-col gap-5">
          <Alert tone="success">If an account exists for that address, a password reset email is on its way.</Alert>
          <Link to="/login" className="text-center text-body-sm font-medium text-link hover:underline">
            Back to log in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          {error && <Alert tone={error.tone}>{error.text}</Alert>}
          <TextField
            id="reset-email"
            label="Email address"
            required
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={emailError}
          />
          <Button type="submit" loading={sending} className="w-full">
            {sending ? 'Sending…' : 'Send reset link'}
          </Button>
          <Link to="/login" className="text-center text-body-sm font-medium text-link hover:underline">
            Back to log in
          </Link>
        </form>
      )}
    </AuthLayout>
  )
}
