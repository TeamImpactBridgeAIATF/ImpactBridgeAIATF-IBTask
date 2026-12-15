import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { AUTH_STATUS, SIGN_OUT_REASON } from '../../context/authReducer.js'
import AuthLoading from './AuthLoading.jsx'

// Guards private pages. Signed-out visitors are sent to /login.
// Usage in App.jsx: <Route element={<ProtectedRoute />}> ...private routes... </Route>
export default function ProtectedRoute() {
  const { status, reason } = useAuth()
  const location = useLocation()

  if (status === AUTH_STATUS.LOADING) return <AuthLoading />

  if (status === AUTH_STATUS.UNAUTHENTICATED) {
    // After an explicit logout, do not remember the page. Otherwise logging in again would jump straight back to it.
    const state =
      reason === SIGN_OUT_REASON.SIGNED_OUT
        ? { reason }
        : { reason, from: location.pathname + location.search }
    return <Navigate to="/login" replace state={state} />
  }

  return <Outlet />
}
