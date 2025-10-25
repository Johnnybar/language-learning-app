import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://localhost:3000',
      '/chat': 'http://localhost:3001',
      '/vocab': 'http://localhost:3000'
    }
  },
  // Vitest config (typed loosely in Vite config file)
  // @ts-expect-error - vite types don't include 'test'
  test: {
    environment: 'jsdom'
  }
});
