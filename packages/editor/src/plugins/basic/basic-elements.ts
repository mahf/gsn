import {
  ParagraphPlugin,
  HeadingPlugin,
  BlockquotePlugin,
  HorizontalRulePlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Basic block elements plugins
 */
export const basicElementsPlugins: PlatePlugin[] = [
  ParagraphPlugin,
  HeadingPlugin,
  BlockquotePlugin,
  HorizontalRulePlugin,
];

export {
  ParagraphPlugin,
  HeadingPlugin,
  BlockquotePlugin,
  HorizontalRulePlugin,
};