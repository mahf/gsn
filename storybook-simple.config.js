const path = require('path');

module.exports = {
  stories: [
    './packages/editor/src/**/*.stories.@(js|jsx|ts|tsx)',
  ],
  addons: [
    '@storybook/addon-essentials',
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  viteFinal: async (config) => {
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...config.resolve.alias,
      '@gsnjs/editor': path.resolve(__dirname, 'packages/editor/src'),
      '@gsnjs/design': path.resolve(__dirname, 'packages/design/src'),
    };
    return config;
  },
};