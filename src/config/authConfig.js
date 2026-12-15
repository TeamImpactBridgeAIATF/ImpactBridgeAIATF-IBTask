
export const ACCOUNT_TYPE_STEP_ENABLED = true

export const AUTH_MODE = 'supabase'

export const POLICY_LINKS = {
  termsUrl: (import.meta.env.VITE_TERMS_URL ?? '').trim(),
  privacyUrl: (import.meta.env.VITE_PRIVACY_URL ?? '').trim(),
}

export const policyLinksConfigured = Boolean(
  POLICY_LINKS.termsUrl && POLICY_LINKS.privacyUrl
)
