import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function excludePublicBooksPlugin(shouldExclude: boolean): Plugin {
  return {
    name: 'sa11-exclude-public-books',
    closeBundle() {
      if (!shouldExclude) return;
      const distBooksDir = path.resolve(process.cwd(), 'dist', 'books');
      if (fs.existsSync(distBooksDir)) {
        fs.rmSync(distBooksDir, { recursive: true, force: true });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const booksBaseUrl = (env.VITE_BOOKS_BASE_URL ?? '').trim().replace(/\/+$/, '');
  const excludeBooks = env.VITE_EXCLUDE_BOOKS === '1' && booksBaseUrl.length > 0;
  return {
    base: './',
    plugins: [react(), excludePublicBooksPlugin(excludeBooks)],
    define: {
      'globalThis.__SA11_API_BASE_URL__': JSON.stringify(env.VITE_API_BASE_URL ?? ''),
      'globalThis.__SA11_BOOKS_BASE_URL__': JSON.stringify(booksBaseUrl || './books'),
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
