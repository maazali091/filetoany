import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: process.env.VERCEL ? '/' : '/filetoany/',
  build: {
    minify: 'esbuild', // Vite ka default, Vercel par kabhi fail nahi hota
  }
})