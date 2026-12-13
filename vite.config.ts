import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Backend (../backend, FastAPI) runs on 8000 in development. Same-origin /api means no CORS
    // and the session cookie works as it will in production behind the host's rewrite.
    proxy: { '/api': { target: 'http://localhost:8000', changeOrigin: true } }
  }
})
