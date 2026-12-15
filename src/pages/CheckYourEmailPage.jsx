import { useLocation, useNavigate } from 'react-router'
import Button from '../components/ui/Button.jsx'
import { Mail } from '../components/ui/icons.js'
import { AuthHeader, AuthLayout } from '../components/auth/AuthLayout.jsx'

// Registration success state. The account is not active until the email link is used.
// Verification itself is handled in a later stage.
export default function CheckYourEmailPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const email = location.state?.email

  return (
    <AuthLayout>
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-700">
        <Mail className="h-6 w-6" aria-hidden="true" />
      </div>

      <AuthHeader
        eyebrow="Verify your email"
        title="Check your email"
        description={
          email
            ? `We sent a verification link to ${email}. Follow the link in your inbox to verify your account.`
            : 'Follow the link in your inbox to verify your account.'
        }
      />

      <div className="flex flex-col gap-6">
        <p className="text-body-sm text-ink-secondary">
          If you don’t see the email, check your spam or junk folder.
        </p>
        <Button variant="secondary" onClick={() => navigate('/login')} className="w-full">
          Back to login
        </Button>
      </div>
    </AuthLayout>
  )
}
