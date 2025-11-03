import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const isProd = process.env.NODE_ENV === 'production';

export default defineConfig({
  plugins: [react()],
  server: !isProd
    ? {
        port: 5173,
        proxy: {
          '/auth': 'http://localhost:3000',
          '/chat': 'http://localhost:3001',
          '/vocab': 'http://localhost:3000',
        },
      }
    : undefined,
  test: {
    environment: 'jsdom',
  },
});
