import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@gsnjs/editor': resolve(__dirname, '../../packages/editor/src'),
      '@gsnjs/design': resolve(__dirname, '../../packages/design/src'),
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom', '@platejs/react'],
  },
});