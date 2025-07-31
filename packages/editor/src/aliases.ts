/**
 * Backwards compatibility aliases for the unified editor library
 * 
 * This file provides aliases to ensure existing code using the old
 * separate package structure continues to work without modification.
 */

// Legacy classic-editor exports
export { ClassicEditor } from './components/classic/classic-editor';
export { classicEditorPlugins } from './components/editor/editor-plugins';

// Legacy comment-editor exports  
export { CommentEditor } from './components/comment/comment-editor';
export { commentEditorPlugins } from './components/editor/editor-plugins';

// Legacy document-editor exports
export { DocumentEditor } from './components/document/document-editor';
export { documentEditorPlugins } from './components/editor/editor-plugins';

// Legacy markdown-editor exports
export { MarkdownEditor } from './components/markdown/markdown-editor';
export { markdownEditorPlugins } from './components/editor/editor-plugins';

// Legacy package structure compatibility
export const classicEditor = { ClassicEditor };
export const commentEditor = { CommentEditor };
export const documentEditor = { DocumentEditor };
export const markdownEditor = { MarkdownEditor };

// Plugin collections for legacy usage
export const plugins = {
  classic: classicEditorPlugins,
  comment: commentEditorPlugins,
  document: documentEditorPlugins,
  markdown: markdownEditorPlugins,
};

// Default exports for backwards compatibility
export default {
  ClassicEditor,
  CommentEditor,
  DocumentEditor,
  MarkdownEditor,
  plugins,
};