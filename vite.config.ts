import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  // Tauri expects a fixed port in dev and a strictPort failure if busy
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true
  },
  build: {
    // Tauri uses Chromium on Windows and WebKit on macOS/Linux
    target: 'es2021',
    minify: 'esbuild',
    sourcemap: false
  }
})
