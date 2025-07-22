import {
  FontFamilyPlugin,
  FontSizePlugin,
  FontWeightPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Font plugins for font family, size, and weight
 */
export const fontPlugins: PlatePlugin[] = [
  FontFamilyPlugin,
  FontSizePlugin,
  FontWeightPlugin,
];

export {
  FontFamilyPlugin,
  FontSizePlugin,
  FontWeightPlugin,
};