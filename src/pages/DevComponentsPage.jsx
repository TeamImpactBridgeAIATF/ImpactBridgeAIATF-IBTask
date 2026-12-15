// Development-only component gallery (Stage 2). Route: /dev/components. Not part of the production build.
import { useState } from 'react'
import Alert from '../components/ui/Alert.jsx'
import AccountTypeCard from '../components/ui/AccountTypeCard.jsx'
import Button from '../components/ui/Button.jsx'
import Checkbox from '../components/ui/Checkbox.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import Logo from '../components/ui/Logo.jsx'
import PasswordField from '../components/ui/PasswordField.jsx'
import TextField from '../components/ui/TextField.jsx'
import { useToast } from '../components/ui/Toast.jsx'
import { Building, LogOut, Stethoscope, User } from '../components/ui/icons.js'
import { getConfirmPasswordError, getEmailError, getNewPasswordError } from '../lib/validation.js'

function Section({ title, children }) {
  return (
    <section className="mt-12 first:mt-0">
      <h2 className="text-h4 text-ink">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export default function DevComponentsPage() {
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [accountType, setAccountType] = useState('individual')
  const [terms, setTerms] = useState(false)
  const [termsError, setTermsError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const demoStrength = ['abc', 'abcdefgh', 'Password1', 'Tr0ub4dor&3!']

  function handleLogoutConfirm() {
    setBusy(true)
    window.setTimeout(() => {
      setBusy(false)
      setConfirmOpen(false)
      toast.success('Logged out', 'Gallery demo only. No session was ended.')
    }, 1200)
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <header className="flex flex-col gap-6">
        <Logo width={144} />
        <div>
          <p className="text-caption font-semibold uppercase tracking-wider text-primary-700">Development only</p>
          <h1 className="mt-2 text-h1">Component gallery</h1>
          <p className="mt-2 text-body text-ink-secondary">Each shared component is shown in its states.</p>
        </div>
      </header>

      <Section title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button>Continue</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="text">Text action</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="primary" loading>Signing in…</Button>
          <Button variant="primary" disabled>Disabled</Button>
          <Button variant="icon" aria-label="Log out"><LogOut className="h-5 w-5" aria-hidden="true" /></Button>
        </div>
      </Section>

      <Section title="Text input">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="gallery-email"
            label="Email address"
            required
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={email ? getEmailError(email) : ''}
          />
          <TextField id="gallery-hint" label="Full name" hint="As it should appear on your account" placeholder="Enter your full name" />
          <TextField id="gallery-disabled" label="Invited email (read-only)" value="test.user@ibtask.example" disabled readOnly />
          <TextField id="gallery-error" label="Email address" value="name@" error="Enter a valid email address" readOnly />
        </div>
      </Section>

      <Section title="Password input and strength">
        <div className="grid gap-5 sm:grid-cols-2">
          <PasswordField
            id="gallery-password"
            label="Password"
            required
            showStrength
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={password ? getNewPasswordError(password) : ''}
          />
          <PasswordField
            id="gallery-confirm"
            label="Confirm password"
            required
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            error={confirm ? getConfirmPasswordError(password, confirm) : ''}
          />
        </div>
        <p className="mt-6 text-label text-ink-secondary">Strength samples to compare:</p>
        <ul className="mt-2 flex flex-wrap gap-2 text-body-sm text-ink-secondary">
          {demoStrength.map((sample) => (
            <li key={sample} className="rounded-md bg-surface-muted px-3 py-1.5 font-mono">{sample}</li>
          ))}
        </ul>
      </Section>

      <Section title="Checkbox">
        <Checkbox
          checked={terms}
          onChange={(event) => {
            setTerms(event.target.checked)
            if (event.target.checked) setTermsError('')
          }}
          label="I accept the Terms & Privacy Policy"
          error={termsError}
        />
        <div className="mt-2">
          <Button variant="text" onClick={() => setTermsError('You must accept the terms')}>Show terms error</Button>
        </div>
      </Section>

      <Section title="Account type cards">
        <div role="radiogroup" aria-label="Account type" className="grid gap-3">
          <AccountTypeCard name="gallery-type" value="individual" checked={accountType === 'individual'} onChange={() => setAccountType('individual')} title="Individual" description="Organise personal tasks, manage daily activities and stay on top of your priorities." Icon={User} />
          <AccountTypeCard name="gallery-type" value="business" checked={accountType === 'business'} onChange={() => setAccountType('business')} title="Business" description="Manage work-related tasks and organise business activities." Icon={Building} />
          <AccountTypeCard name="gallery-type" value="medical_professional" checked={accountType === 'medical_professional'} onChange={() => setAccountType('medical_professional')} title="Medical Professional" description="Organise clinical and professional tasks, deadlines and daily priorities." Icon={Stethoscope} />
        </div>
      </Section>

      <Section title="Alerts">
        <div className="grid gap-3">
          <Alert tone="error" title="Invalid email or password">Check your details and try again.</Alert>
          <Alert tone="warning" title="Verify your email">Please verify your email address before logging in.</Alert>
          <Alert tone="success" title="Password changed successfully">Your IBTask account password has been changed.</Alert>
          <Alert tone="info" title="Check your inbox">Follow the link in the email to verify your account.</Alert>
        </div>
      </Section>

      <Section title="Dialog and toast">
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setConfirmOpen(true)}>Open log-out confirmation</Button>
          <Button variant="secondary" onClick={() => toast.success('Changes saved', 'Your account settings are up to date.')}>Show success toast</Button>
          <Button variant="secondary" onClick={() => toast.error('Could not save', 'Try again in a moment.')}>Show error toast</Button>
        </div>
      </Section>

      <ConfirmDialog
        open={confirmOpen}
        title="Log out of IBTask?"
        description="You can log back in whenever you're ready to continue managing your tasks."
        confirmLabel="Log out"
        loading={busy}
        onConfirm={handleLogoutConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </main>
  )
}
