import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5179,
    proxy: {
      '/oracle': {
        target: 'http://127.0.0.1:18101',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/oracle/, ''),
      },
    },
  },
})
