import createViteConfig from '@gsnjs/shared/vite';
import pkg from './package.json';

export default ({ mode }) => createViteConfig({}, {
    mode,
    pkg,
    features: {
        react: true,
        css: true,
        dom: true,
    },
});
