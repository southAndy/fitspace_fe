import { fileURLToPath, URL } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Dev proxy target — point this at your running backend.
  const apiTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:3000'

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      proxy: {
        // Frontend calls /api/v1/... → proxied to backend, avoiding CORS in dev.
        // The backend serves under the same /api/v1 global prefix, so no rewrite.
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  }
})
