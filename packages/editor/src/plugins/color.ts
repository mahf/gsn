import {
  FontColorPlugin,
  FontBackgroundColorPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Color plugins for text and background colors
 */
export const colorPlugins: PlatePlugin[] = [
  FontColorPlugin,
  FontBackgroundColorPlugin,
];

export {
  FontColorPlugin,
  FontBackgroundColorPlugin,
};