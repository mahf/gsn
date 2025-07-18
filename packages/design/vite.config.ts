import createViteConfig from '@gsnjs/shared/vite';
import pkg from './package.json';

export default ({ mode }) => createViteConfig({}, {
    mode,
    pkg,
    features: {
        react: false,
        css: true,
        dom: true,
    },
});
