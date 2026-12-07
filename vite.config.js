import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { sitePages } from './site-pages.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), sitePages()],
})
