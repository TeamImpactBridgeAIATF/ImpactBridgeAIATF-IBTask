import { Navigate, Route, Routes } from 'react-router'
import { ToastProvider } from './components/ui/Toast.jsx'
import GuestRoute from './components/auth/GuestRoute.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import AppShell from './components/app/AppShell.jsx'
import { AuthProvider } from './context/AuthProvider.jsx'
import CheckYourEmailPage from './pages/CheckYourEmailPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import DevComponentsPage from './pages/DevComponentsPage.jsx'
import ListPage from './pages/ListPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import SettingsSecurityPage from './pages/SettingsSecurityPage.jsx'
import VerifyEmailPage from './pages/VerifyEmailPage.jsx'

// The component gallery is available only while developing (npm run dev).
const devRoutes = import.meta.env.DEV
  ? [<Route key="dev-components" path="/dev/components" element={<DevComponentsPage />} />]
  : []

// Route map:
//   public              /, /check-your-email, the dev gallery
//   guest only          /login, /register, /register/:accountType   (signed-in users go to the dashboard)
//   protected           /dashboard, /lists/:listId, /settings        (signed-out users go to /login)
export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/register/:accountType" element={<RegisterPage />} />
          </Route>

          <Route path="/check-your-email" element={<CheckYourEmailPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/auth/verify-email" element={<VerifyEmailPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/lists/:listId" element={<ListPage />} />
              <Route path="/settings" element={<SettingsSecurityPage />} />
            </Route>
          </Route>

          {devRoutes}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  )
}
