import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  cacheDir: './.vite_cache_admin',
  server: {
    port: 3001,
    strictPort: true,
    host: true
  },
  preview: {
    port: 3001,
    strictPort: true,
    host: true
  }
});
