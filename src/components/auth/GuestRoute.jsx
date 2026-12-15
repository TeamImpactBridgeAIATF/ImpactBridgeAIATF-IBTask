import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { AUTH_STATUS } from '../../context/authReducer.js'
import { getSafeReturnPath } from '../../lib/redirect.js'
import AuthLoading from './AuthLoading.jsx'

// Guards the sign-in and registration pages. Signed-in users are sent on to their destination,
// or to /dashboard when there is none. Used for: <Route element={<GuestRoute />}>...</Route>
export default function GuestRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === AUTH_STATUS.LOADING) return <AuthLoading />

  if (status === AUTH_STATUS.AUTHENTICATED) {
    return <Navigate to={getSafeReturnPath(location.state?.from)} replace />
  }

  return <Outlet />
}
