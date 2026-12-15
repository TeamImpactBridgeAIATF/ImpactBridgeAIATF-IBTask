
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { supabase } from '../lib/supabaseClient.js'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import { AuthHeader, AuthLayout } from '../components/auth/AuthLayout.jsx'

export default function VerifyEmailPage() {
  const navigate = useNavigate()
  const [status, setStatus] = useState('verifying')
  const [message, setMessage] = useState('Confirming your email address...')

  useEffect(() => {
    let active = true

    async function verify() {
      try {
        const params = new URLSearchParams(window.location.search)
        const code = params.get('code')
        const hash = new URLSearchParams(
          window.location.hash.replace(/^#/, '')
        )

        const errorDescription = hash.get('error_description')
        if (errorDescription) {
          throw new Error(errorDescription)
        }

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code)
          if (error) throw error
        }

        const { data, error } = await supabase.auth.getSession()
        if (error) throw error

        if (!data.session?.user?.email_confirmed_at) {
          throw new Error('Email confirmation could not be completed.')
        }

        if (active) {
          setStatus('verified')
          setMessage('Your email address has been verified. You can now use IBTask.')
        }
      } catch {
        if (active) {
          setStatus('error')
          setMessage('This verification link is invalid or expired. Request a new verification email.')
        }
      }
    }

    verify()

    return () => {
      active = false
    }
  }, [])

  return (
    <AuthLayout>
      <AuthHeader
        eyebrow="Email verification"
        title={
          status === 'verified'
            ? 'Email verified'
            : status === 'error'
              ? 'Verification failed'
              : 'Verifying your email'
        }
        description={message}
      />

      {status === 'error' && (
        <Alert tone="error">{message}</Alert>
      )}

      <Button
        onClick={() => navigate('/login')}
        className="w-full"
        disabled={status === 'verifying'}
      >
        {status === 'verified' ? 'Go to login' : 'Back to login'}
      </Button>
    </AuthLayout>
  )
}
