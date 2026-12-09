import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normId = id.replace(/\\/g, '/');
          if (normId.includes('/node_modules/three/')) {
            return 'three-vendor';
          }
          if (
            normId.includes('/node_modules/react/') ||
            normId.includes('/node_modules/react-dom/') ||
            normId.includes('/node_modules/scheduler/')
          ) {
            return 'react-vendor';
          }
          if (normId.includes('/node_modules/lucide-react/')) {
            return 'icons-vendor';
          }
          if (normId.includes('/src/data/')) {
            return 'curriculum-data';
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
});
