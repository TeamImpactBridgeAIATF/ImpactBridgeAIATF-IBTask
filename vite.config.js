import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
//
// Development proxy. The browser calls http://localhost:5173/api/..., and Vite forwards each request
// to BACKEND_ORIGIN in .env.local. Because the requests look same-origin to the browser, the session
// cookie is sent and stored normally, and no CORS setup is needed.
// Production does not use this proxy. See docs/BACKEND_INTEGRATION.md.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backend = env.BACKEND_ORIGIN

  return {
    plugins: [react()],
    server: backend
      ? { proxy: { '/api': { target: backend, changeOrigin: true } } }
      : {},
  }
})
