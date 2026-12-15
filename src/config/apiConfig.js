// Where the app gets its lists and items.
//
//   'dev' : DEVELOPMENT ONLY. Data is stored in this browser, separately for each user.
//           The UI shows a "Development data" notice while this mode is active.
//   'api' : the real backend. Requires VITE_API_BASE_URL.
//
// Development builds (npm run dev) default to 'dev'. Set VITE_DATA_MODE=api to test against a real backend.
// Production builds ALWAYS use 'api', so development data can never reach a live site.
const requestedMode = import.meta.env.VITE_DATA_MODE
export const DATA_MODE = import.meta.env.DEV && requestedMode !== 'api' ? 'dev' : 'api'

// The backend address, with any trailing slash removed. Empty until the backend exists.
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '')
