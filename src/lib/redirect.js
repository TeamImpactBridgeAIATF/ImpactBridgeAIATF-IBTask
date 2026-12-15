// Decides where to send a user after login.
// Only paths inside this app are allowed. Links to other websites ("https://...") and
// protocol-relative links ("//...") are rejected, so a crafted link cannot send users elsewhere.
const AUTH_PAGES = ['/login', '/register']

export function getSafeReturnPath(value, fallback = '/dashboard') {
  if (typeof value !== 'string') return fallback
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return fallback

  // Never send a signed-in user back to a sign-in page.
  const isAuthPage = AUTH_PAGES.some(
    (page) => value === page || value.startsWith(`${page}/`) || value.startsWith(`${page}?`)
  )
  return isAuthPage ? fallback : value
}
