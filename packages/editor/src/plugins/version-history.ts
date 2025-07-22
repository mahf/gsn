import {
  HistoryPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Version history plugin for undo/redo and history management
 */
export const versionHistoryPlugins: PlatePlugin[] = [
  HistoryPlugin,
];

export {
  HistoryPlugin,
};