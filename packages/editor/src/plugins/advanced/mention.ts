import {
  MentionPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Mention plugin for @mentions
 */
export const mentionPlugins: PlatePlugin[] = [
  MentionPlugin,
];

export {
  MentionPlugin,
};