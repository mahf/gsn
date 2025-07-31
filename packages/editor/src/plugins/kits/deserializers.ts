import {
  HtmlPlugin,
  MarkdownPlugin,
  DocxPlugin,
  CsvPlugin,
  JiraPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Deserializer plugins for importing content from various formats
 */
export const deserializerPlugins: PlatePlugin[] = [
  HtmlPlugin,
  MarkdownPlugin,
  DocxPlugin,
  CsvPlugin,
  JiraPlugin,
];

export {
  HtmlPlugin,
  MarkdownPlugin,
  DocxPlugin,
  CsvPlugin,
  JiraPlugin,
};