import {
  ExitBreakPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Exit break plugin for exiting blocks with Enter
 */
export const exitBreakPlugins: PlatePlugin[] = [
  ExitBreakPlugin,
];

export {
  ExitBreakPlugin,
};