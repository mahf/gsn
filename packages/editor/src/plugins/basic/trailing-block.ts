import {
  TrailingBlockPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Trailing block plugin for ensuring a trailing paragraph
 */
export const trailingBlockPlugins: PlatePlugin[] = [
  TrailingBlockPlugin,
];

export {
  TrailingBlockPlugin,
};