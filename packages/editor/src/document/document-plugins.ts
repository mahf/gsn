'use client';

export interface DocumentPluginOptions {
  enableCollaboration?: boolean;
  enableComments?: boolean;
  enableSuggestions?: boolean;
}

export function createDocumentPlugins(options: DocumentPluginOptions = {}) {
  return [
    // Document-specific plugins would go here
  ];
}