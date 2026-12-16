import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    base: './',
    plugins: [react()],
    define: {
      'globalThis.__SA11_API_BASE_URL__': JSON.stringify(env.VITE_API_BASE_URL ?? ''),
    },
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
  };
});
