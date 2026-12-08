import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages project site: /counselors-table-spectator-pm/
const base =
  process.env.VITE_BASE ||
  (process.env.GITHUB_PAGES === '1' ? '/counselors-table-spectator-pm/' : '/')

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    port: 5179,
    fs: { allow: ['..'] },
    proxy: {
      '/oracle': {
        target: 'http://127.0.0.1:18101',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/oracle/, ''),
      },
      '^/arena/': {
        target: 'http://127.0.0.1:18102',
        changeOrigin: true,
      },
    },
  },
})
