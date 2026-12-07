import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './', // Ensures relative paths for GitHub Pages & Tauri compatibility
  server: {
    port: 3000,
    host: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;

          if (
            id.includes('date-holidays') ||
            id.includes('moment-timezone') ||
            id.includes('/moment/') ||
            id.includes('caldate') ||
            id.includes('date-chinese') ||
            id.includes('date-easter') ||
            id.includes('astronomia')
          ) {
            return 'holidays-vendor';
          }

          if (
            id.includes('@codemirror/') ||
            id.includes('@lezer/') ||
            id.includes('@uiw/react-codemirror') ||
            id.includes('@uiw/codemirror-')
          ) {
            return 'codemirror-vendor';
          }

          if (
            id.includes('/react/') ||
            id.includes('/react-dom/') ||
            id.includes('framer-motion')
          ) {
            return 'react-vendor';
          }
        },
      },
    },
  },
});
