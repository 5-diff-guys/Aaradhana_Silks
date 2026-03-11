import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // ── Dev proxy — avoids CORS issues when calling the local backend ──
    proxy: {
      '/api': {
        target: 'https://aaradhana.onrender.com',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
