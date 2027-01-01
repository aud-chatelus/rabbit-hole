import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative addresses, so the app works in a folder such as /rabbit-hole/ as well as at the top of a site.
export default defineConfig({ base: './', plugins: [react()], server: { port: 5190, strictPort: true }, build: { chunkSizeWarningLimit: 900 } })
