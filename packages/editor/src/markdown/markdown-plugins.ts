'use client';

export interface MarkdownPluginOptions {
  enablePreview?: boolean;
  livePreview?: boolean;
}

export function createMarkdownPlugins(options: MarkdownPluginOptions = {}) {
  return [
    // Markdown-specific plugins would go here
  ];
}