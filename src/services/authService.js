
import { supabase } from '../lib/supabaseClient.js'
import { AuthError } from './authErrors.js'

function handleError(error, context) {
  const message = error?.message?.toLowerCase() || ''

  if (context === 'password-reset') return new AuthError('PASSWORD_RESET_FAILED')
  if (context === 'password-change') return new AuthError('PASSWORD_CHANGE_FAILED')
  if (context === 'oauth') return new AuthError('OAUTH_FAILED')
  if (context === 'account-delete') return new AuthError('ACCOUNT_DELETE_FAILED')

  if (message.includes('invalid login credentials')) {
    return new AuthError('INVALID_CREDENTIALS')
  }

  if (message.includes('already registered')) {
    return new AuthError('REGISTRATION_FAILED')
  }

  if (message.includes('rate limit')) {
    return new AuthError('RATE_LIMITED')
  }

  if (context === 'login') {
    return new AuthError('INVALID_CREDENTIALS')
  }

  if (context === 'verify') {
    return new AuthError('VERIFICATION_FAILED')
  }

  return new AuthError('SERVER_ERROR')
}

function formatUser(user) {
  return {
    id: user.id,
    email: user.email,
    fullName:
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split('@')[0],
  }
}

export const authService = {
  mode: 'supabase',

  async getSession() {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw handleError(error, 'session')

    if (!data.session) return null

    return {
      user: formatUser(data.session.user),
      expiresAt: null,
    }
  },

  async login({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw handleError(error, 'login')

    return {
      status: 'signed_in',
      user: formatUser(data.user),
      expiresAt: null,
    }
  },

  async register({ email, password, fullName, accountType }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/verify-email`,
        data: {
          full_name: fullName,
          account_type: accountType || 'individual',
        },
      },
    })

    if (error) throw handleError(error, 'register')

    return {
      status: 'verification_sent',
      email,
      user: data.user ? formatUser(data.user) : null,
    }
  },

  async verifyEmail() {
    const { data, error } = await supabase.auth.getSession()

    if (error || !data.session) {
      throw new AuthError('VERIFICATION_FAILED')
    }

    return {
      status: 'verified',
      user: formatUser(data.session.user),
    }
  },

  async requestPasswordReset(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) throw handleError(error, 'password-reset')
    return { status: 'reset_email_sent' }
  },

  async updatePassword(password) {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw handleError(error, 'password-change')
    return { status: 'password_changed' }
  },

  async signInWithOAuth(provider) {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/dashboard` },
    })
    if (error) throw handleError(error, 'oauth')
  },

  async deleteAccount() {
    const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' })
    if (error) throw handleError(error, 'account-delete')
    await supabase.auth.signOut({ scope: 'local' })
  },

  async logout() {
    const { error } = await supabase.auth.signOut()
    if (error) throw handleError(error, 'logout')
  },
}
