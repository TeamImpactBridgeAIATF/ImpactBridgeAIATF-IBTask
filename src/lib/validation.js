// Form validation rules. Messages match the Figma validation states.
// These check form fields only. Server errors are handled by src/services/authErrors.js.

export const MIN_PASSWORD_LENGTH = 8

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
}

export function getEmailError(value) {
  if (!value.trim()) return 'Enter your email address'
  if (!isValidEmail(value)) return 'Enter a valid email address'
  return ''
}

// Used on the login form: any password is accepted for format; only presence is required.
export function getRequiredPasswordError(value) {
  if (!value) return 'Enter your password'
  return ''
}

// Used on registration and any "new password" field.
export function getNewPasswordError(value) {
  if (!value) return 'Enter a password'
  if (value.length < MIN_PASSWORD_LENGTH) return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
  return ''
}

export function getConfirmPasswordError(password, confirm) {
  if (!confirm) return 'Re-enter your password'
  if (confirm !== password) return 'Passwords do not match'
  return ''
}

export function getNameError(value) {
  if (!value.trim()) return 'Enter your full name'
  if (value.trim().length > 80) return 'Name must be 80 characters or fewer'
  return ''
}

export function getTermsError(accepted) {
  if (!accepted) return 'You must accept the terms'
  return ''
}
