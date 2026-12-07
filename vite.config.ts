import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './', // Ensures relative paths for GitHub Pages & Tauri compatibility
  server: {
    port: 3000,
    host: true
  }
});
