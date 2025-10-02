const path = require('path');

module.exports = {
  stories: [
    '../packages/editor/src/**/*.stories.@(js|jsx|ts|tsx)',
  ],
  addons: [],
  framework: {
    name: '@storybook/react-webpack5',
    options: {},
  },
  core: {
    builder: '@storybook/builder-webpack5',
  },
  webpackFinal: async (config) => {
    // 简化webpack配置
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...config.resolve.alias,
      '@gsnjs/editor': path.resolve(__dirname, '../packages/editor/src'),
      '@gsnjs/design': path.resolve(__dirname, '../packages/design/src'),
    };
    
    // 添加对TypeScript的支持
    config.module = config.module || {};
    config.module.rules = config.module.rules || [];
    
    return config;
  },
};