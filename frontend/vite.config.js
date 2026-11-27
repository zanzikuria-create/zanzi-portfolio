import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const frontendDirectory = dirname(fileURLToPath(import.meta.url))
const pages = [
  'index',
  'about',
  'skills',
  'projects',
  'project-details',
  'certificates',
  'contact',
  'admin/login',
  'admin/dashboard',
  'admin/messages',
  'admin/projects',
  'admin/skills',
  'admin/certificates',
  'admin/achievements',
  'admin/profile',
]

export default defineConfig({
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/health': 'http://127.0.0.1:8000',
    },
  },
  build: {
    outDir: resolve(frontendDirectory, '../dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: Object.fromEntries(
        pages.map((page) => [page, resolve(frontendDirectory, `${page}.html`)]),
      ),
    },
  },
})