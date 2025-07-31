import {
  ListPlugin,
  BulletedListPlugin,
  NumberedListPlugin,
  ListItemPlugin,
  TodoListPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * List plugins for bullet points, numbered lists, and todo lists
 */
export const listPlugins: PlatePlugin[] = [
  ListPlugin,
  BulletedListPlugin,
  NumberedListPlugin,
  ListItemPlugin,
  TodoListPlugin,
];

export {
  ListPlugin,
  BulletedListPlugin,
  NumberedListPlugin,
  ListItemPlugin,
  TodoListPlugin,
};