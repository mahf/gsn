import {
  IndentPlugin,
  IndentListPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Indent plugins for managing text and list indentation
 */
export const indentPlugins: PlatePlugin[] = [
  IndentPlugin,
  IndentListPlugin,
];

export {
  IndentPlugin,
  IndentListPlugin,
};