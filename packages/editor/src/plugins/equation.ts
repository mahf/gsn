import {
  EquationPlugin,
  InlineEquationPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Equation plugins for mathematical expressions
 */
export const equationPlugins: PlatePlugin[] = [
  EquationPlugin,
  InlineEquationPlugin,
];

export {
  EquationPlugin,
  InlineEquationPlugin,
};