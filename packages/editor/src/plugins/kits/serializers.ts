import {
  HtmlPlugin,
  MarkdownPlugin,
  DocxPlugin,
  CsvPlugin,
} from '@platejs/react';
import type { PlatePlugin } from '@platejs/react';

/**
 * Serializer plugins for exporting content to various formats
 */
export const serializerPlugins: PlatePlugin[] = [
  HtmlPlugin,
  MarkdownPlugin,
  DocxPlugin,
  CsvPlugin,
];

export {
  HtmlPlugin as HtmlSerializerPlugin,
  MarkdownPlugin as MarkdownSerializerPlugin,
  DocxPlugin as DocxSerializerPlugin,
  CsvPlugin as CsvSerializerPlugin,
};