import { defineConfig } from 'vite'

// Para GitHub Pages: base = '/nome-do-repo/'
// Em dev local, usa '/'
const isGitHubPages = process.env.GITHUB_PAGES === 'true'
const base = isGitHubPages ? '/xadrez-p2p/' : '/'

export default defineConfig({
  base,
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true
  },
  server: {
    port: 5173,
    host: true
  },
  worker: {
    format: 'es'
  }
})