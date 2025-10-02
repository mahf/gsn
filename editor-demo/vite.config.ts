import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@gsnjs/editor': resolve(__dirname, '../packages/editor/src'),
      '@gsnjs/design': resolve(__dirname, '../packages/design/src'),
      '@gsnjs/core': resolve(__dirname, '../packages/core/src'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  optimizeDeps: {
    include: ['react', 'react-dom'],
  },
});