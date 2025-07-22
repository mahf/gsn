import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  external: [
    'react',
    'react-dom',
    'slate',
    'slate-react',
    'slate-history',
    '@platejs/react',
    '@platejs/core',
    '@platejs/common'
  ],
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
});