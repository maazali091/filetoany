import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: process.env.VERCEL ? '/' : '/filetoany/',
  
  // ✅ 1. CSS ko chote chunks mein divide karega (Performance ke liye)
  cssCodeSplit: true,

  build: {
    // ✅ 2. esbuild Vite ka default minifier hai, yeh Vercel par kabhi fail nahi hota aur bijli ki tarah fast hai
    minify: 'esbuild',
    
    // ✅ 3. Manual Chunks ko function form mein likha hai taake Vercel error na de
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Agar file node_modules se hai, toh usay 'vendor' chunk mein daal do
          if (id.includes('node_modules')) {
            return 'vendor';
          }
        },
      },
    },
  },

  server: {
    host: true,
    strictPort: true,
    hmr: {
      overlay: true,
    },
  },
})