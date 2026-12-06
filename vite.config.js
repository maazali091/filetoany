// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// import tailwindcss from '@tailwindcss/vite'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react(), tailwindcss()],
//   base: process.env.VERCEL ? '/' : '/filetoany/', 
//   server: {
//     host: true, // ya 'localhost'
//     strictPort: true,
//     hmr: {
//       overlay: true,
//     },
//   },
// })






import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: process.env.VERCEL ? '/' : '/filetoany/', 
  
  // ✅ 1. CSS ko chote chunks mein divide karega (Render-blocking kam karne ke liye)
  cssCodeSplit: true, 

  build: {
    // ✅ 2. CSS ko aur chota aur fast banayega
    cssMinify: 'lightningcss', 
    
    // ✅ 3. Vendor code (React, Router) ko alag chunk mein daalega
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },

  server: {
    host: true, // ya 'localhost'
    strictPort: true,
    hmr: {
      overlay: true,
    },
  },
})