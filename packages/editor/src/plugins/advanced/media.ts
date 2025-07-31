import {
  ImagePlugin,
  MediaEmbedPlugin,
  CaptionPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Media plugins for images, videos, and embeds
 */
export const mediaPlugins: PlatePlugin[] = [
  ImagePlugin,
  MediaEmbedPlugin,
  CaptionPlugin,
];

export {
  ImagePlugin,
  MediaEmbedPlugin,
  CaptionPlugin,
};