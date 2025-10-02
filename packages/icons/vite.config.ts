import { defineConfig } from 'vite';
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons';
import { resolve } from 'path';

export default defineConfig({
  plugins: [
    createSvgIconsPlugin({
      iconDirs: [
        resolve(process.cwd(), '../../icons/lucide'),
        resolve(process.cwd(), '../../icons/custom'),
        resolve(process.cwd(), '../../icons/app'),
        resolve(process.cwd(), '../../icons/social')
      ],
      symbolId: 'icon-[dir]-[name]',
      inject: 'body-last',
      customDomId: '__svg__icons__dom__'
    })
  ],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'GSNIcons',
      formats: ['es', 'cjs'],
      fileName: (format) => `index.${format === 'es' ? 'js' : 'cjs'}`
    },
    rollupOptions: {
      external: ['react', 'react-dom'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM'
        }
      }
    }
  }
});