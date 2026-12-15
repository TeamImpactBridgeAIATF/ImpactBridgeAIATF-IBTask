import { createContext } from 'react'

// The context object only. The provider lives in AuthProvider.jsx and the hook in hooks/useAuth.js.
export const AuthContext = createContext(null)
