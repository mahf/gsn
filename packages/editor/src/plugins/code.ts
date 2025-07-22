import {
  CodeBlockPlugin,
  CodeLinePlugin,
  CodeSyntaxPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Code plugins for code blocks and syntax highlighting
 */
export const codePlugins: PlatePlugin[] = [
  CodeBlockPlugin,
  CodeLinePlugin,
  CodeSyntaxPlugin,
];

export {
  CodeBlockPlugin,
  CodeLinePlugin,
  CodeSyntaxPlugin,
};