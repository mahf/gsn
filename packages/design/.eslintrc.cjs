/**
 * Specific eslint rules for this app/package, extends the base rules
 * @see https://github.com/teableio/teable/blob/main/docs/about-linters.md
 */

// Workaround for https://github.com/eslint/eslint/issues/3458 (re-export of @rushstack/eslint-patch)
require('@gsnjs/eslint-config-bases/patch/modern-module-resolution');

const { getDefaultIgnorePatterns } = require('@gsnjs/eslint-config-bases/helpers');

module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    tsconfigRootDir: __dirname,
    project: 'tsconfig.eslint.json',
  },
  ignorePatterns: [
    ...getDefaultIgnorePatterns(),
    '/storybook-static',
    'tailwind.shadcnui.config.js',
  ],
  extends: [
    '@gsnjs/eslint-config-bases/typescript',
    '@gsnjs/eslint-config-bases/regexp',
    '@gsnjs/eslint-config-bases/sonar',
    '@gsnjs/eslint-config-bases/jest',
    '@gsnjs/eslint-config-bases/rtl',
    '@gsnjs/eslint-config-bases/storybook',
    '@gsnjs/eslint-config-bases/react',
    // Apply prettier and disable incompatible rules
    '@gsnjs/eslint-config-bases/prettier-plugin',
  ],
  rules: {
    // optional overrides per project
  },
  overrides: [
    {
      files: ['src/**/*.tsx'],
      rules: {
        '@typescript-eslint/naming-convention': 'off',
      },
    },
  ],
};
