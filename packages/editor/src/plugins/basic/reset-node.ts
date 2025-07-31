import {
  ResetNodePlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Reset node plugin for resetting block types
 */
export const resetNodePlugins: PlatePlugin[] = [
  ResetNodePlugin,
];

export {
  ResetNodePlugin,
};