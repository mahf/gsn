import {
  DragOverCursorPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Drag over cursor plugin for showing cursor during drag operations
 */
export const dragOverCursorPlugins: PlatePlugin[] = [
  DragOverCursorPlugin,
];

export {
  DragOverCursorPlugin,
};