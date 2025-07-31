import {
  TablePlugin,
  TableRowPlugin,
  TableCellPlugin,
  TableCellHeaderPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Table plugins for creating and managing tables
 */
export const tablePlugins: PlatePlugin[] = [
  TablePlugin,
  TableRowPlugin,
  TableCellPlugin,
  TableCellHeaderPlugin,
];

export {
  TablePlugin,
  TableRowPlugin,
  TableCellPlugin,
  TableCellHeaderPlugin,
};