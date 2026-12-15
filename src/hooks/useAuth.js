import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext.js'

// Read the sign-in state from any component:
//   const { isAuthenticated, user, signIn, signOut } = useAuth()
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
