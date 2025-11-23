import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Simple config - remove PWA for now to fix build
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
})