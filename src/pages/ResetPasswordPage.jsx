import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import PasswordField from '../components/ui/PasswordField.jsx'
import { AuthHeader, AuthLayout } from '../components/auth/AuthLayout.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { getNewPasswordError } from '../lib/validation.js'
import { getAuthErrorMessage } from '../services/authErrors.js'
import { authService } from '../services/authService.js'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const passwordError = submitted ? getNewPasswordError(password) : ''
  const confirmError = submitted && password !== confirmPassword ? 'Passwords do not match.' : ''

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    setError(null)
    if (getNewPasswordError(password) || password !== confirmPassword) return

    setSaving(true)
    try {
      await authService.updatePassword(password)
      await signOut()
      navigate('/login', { replace: true, state: { notice: 'password-reset' } })
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError, 'account'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <AuthLayout>
      <AuthHeader
        eyebrow="Account recovery"
        title="Choose a new password"
        description="Your new password must be at least 8 characters."
      />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {error && <Alert tone={error.tone}>{error.text}</Alert>}
        <PasswordField
          id="reset-new-password"
          label="New password"
          required
          autoComplete="new-password"
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={passwordError}
        />
        <PasswordField
          id="reset-confirm-password"
          label="Confirm new password"
          required
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          error={confirmError}
        />
        <Button type="submit" loading={saving} className="w-full">
          {saving ? 'Updating…' : 'Update password'}
        </Button>
        <Link to="/login" className="text-center text-body-sm font-medium text-link hover:underline">
          Back to log in
        </Link>
      </form>
    </AuthLayout>
  )
}
