import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import AccountTypeStep from '../components/auth/AccountTypeStep.jsx'
import TermsCheckbox from '../components/auth/TermsCheckbox.jsx'
import { AuthHeader, AuthLayout } from '../components/auth/AuthLayout.jsx'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import PasswordField from '../components/ui/PasswordField.jsx'
import TextField from '../components/ui/TextField.jsx'
import { ArrowLeft } from '../components/ui/icons.js'
import { ACCOUNT_TYPE_STEP_ENABLED } from '../config/authConfig.js'
import { ACCOUNT_TYPES, isAccountType } from '../config/accountTypes.js'
import { authService } from '../services/authService.js'
import { getAuthErrorMessage } from '../services/authErrors.js'
import {
  getConfirmPasswordError,
  getEmailError,
  getNameError,
  getNewPasswordError,
  getTermsError,
} from '../lib/validation.js'

// Where focus moves when validation fails, in visual order.
const FIELD_SELECTORS = {
  fullName: '#reg-full-name',
  email: '#reg-email',
  password: '#reg-password',
  confirmPassword: '#reg-confirm-password',
  acceptedTerms: '[data-field="terms"]',
}

export default function RegisterPage() {
  const { accountType } = useParams()

  // Account-type step switched off: every registration is an Individual one.
  if (!ACCOUNT_TYPE_STEP_ENABLED) {
    if (accountType && accountType !== 'individual') return <Navigate to="/register/individual" replace />
    return <RegistrationForm accountType="individual" showBackLink={false} />
  }

  // Step 1: choose an account type.
  if (!accountType) return <AccountTypeRoute />

  // Unknown type in the URL: return to step 1.
  if (!isAccountType(accountType)) return <Navigate to="/register" replace />

  // Step 2: the form for the chosen type.
  return <RegistrationForm accountType={accountType} showBackLink />
}

function AccountTypeRoute() {
  const navigate = useNavigate()
  return (
    <AuthLayout>
      <AccountTypeStep onContinue={(type) => navigate(`/register/${type}`)} />
    </AuthLayout>
  )
}

function RegistrationForm({ accountType, showBackLink }) {
  const navigate = useNavigate()
  const config = ACCOUNT_TYPES[accountType]

  const [values, setValues] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formAlert, setFormAlert] = useState(null)

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function validate(current) {
    return {
      fullName: getNameError(current.fullName),
      email: getEmailError(current.email),
      password: getNewPasswordError(current.password),
      confirmPassword: getConfirmPasswordError(current.password, current.confirmPassword),
      acceptedTerms: getTermsError(current.acceptedTerms),
    }
  }

  // Errors appear after the first submit, then update as the user types.
  const errors = submitted ? validate(values) : {}

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    setSubmitted(true)
    setFormAlert(null)

    const next = validate(values)
    const firstInvalid = Object.keys(FIELD_SELECTORS).find((field) => next[field])
    if (firstInvalid) {
      document.querySelector(FIELD_SELECTORS[firstInvalid])?.focus()
      return
    }

    setSubmitting(true)
    try {
      const result = await authService.register({
        accountType,
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        acceptedTerms: values.acceptedTerms,
      })
      navigate('/check-your-email', { state: { email: result.email } })
    } catch (error) {
      setFormAlert(getAuthErrorMessage(error, 'register'))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleGoogleSignUp() {
    if (submitting) return
    setFormAlert(null)
    setSubmitting(true)
    try {
      await authService.signInWithOAuth('google')
    } catch (error) {
      setFormAlert(getAuthErrorMessage(error, 'oauth'))
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <AuthHeader eyebrow={config.stepEyebrow} title={config.heading} description={config.subheading} />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {formAlert && <Alert tone={formAlert.tone}>{formAlert.text}</Alert>}

        <TextField
          id="reg-full-name"
          label="Full name"
          required
          autoComplete="name"
          placeholder="Enter your full name"
          value={values.fullName}
          onChange={(event) => update('fullName', event.target.value)}
          error={errors.fullName}
        />

        <TextField
          id="reg-email"
          label="Email address"
          required
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(event) => update('email', event.target.value)}
          error={errors.email}
        />

        <PasswordField
          id="reg-password"
          label="Password"
          required
          showStrength
          autoComplete="new-password"
          placeholder="Create a password"
          value={values.password}
          onChange={(event) => update('password', event.target.value)}
          error={errors.password}
        />

        <PasswordField
          id="reg-confirm-password"
          label="Confirm password"
          required
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={values.confirmPassword}
          onChange={(event) => update('confirmPassword', event.target.value)}
          error={errors.confirmPassword}
        />

        <TermsCheckbox
          data-field="terms"
          checked={values.acceptedTerms}
          onChange={(event) => update('acceptedTerms', event.target.checked)}
          error={errors.acceptedTerms}
        />

        <Button type="submit" loading={submitting} className="w-full">
          {submitting ? 'Creating account…' : 'Create free account'}
        </Button>

        <Button
          variant="secondary"
          type="button"
          loading={submitting}
          className="w-full"
          onClick={handleGoogleSignUp}
        >
          Continue with Google
        </Button>

        {showBackLink && (
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 text-body-sm font-medium text-link underline-offset-4 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Choose another account type
          </Link>
        )}

        <p className="text-center text-body-sm text-ink-secondary">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-link underline-offset-4 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
