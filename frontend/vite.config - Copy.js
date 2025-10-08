import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// ✅ إعدادات Vite لمشروع InDrive.me
export default defineConfig({
  plugins: [react()],

  server: {
    host: 'localhost',
    port: 5173,

    // ✅ Proxy لتوجيه أي طلب يبدأ بـ /api نحو السيرفر (Backend)
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
      },
    },
  },

  // ✅ دعم المسارات المطلقة في import
  resolve: {
    alias: {
      '@': '/src',
    },
  },
})
