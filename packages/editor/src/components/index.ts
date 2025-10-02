// Core Editor Components
export { PlateEditor } from './editor/plate-editor';
export type { PlateEditorProps, PlateEditorRef } from './editor/plate-editor';

// Editor Types
export { ClassicEditor } from './classic/classic-editor';
export type { ClassicEditorProps, ClassicEditorRef } from './classic/classic-editor';

export { DocumentEditor } from './document/document-editor';
export type { DocumentEditorProps } from './document/document-editor';

export { CommentEditor } from './comment/comment-editor';
export type { CommentEditorProps } from './comment/comment-editor';

export { MarkdownEditor } from './markdown/markdown-editor';
export type { MarkdownEditorProps, MarkdownViewMode } from './markdown/markdown-editor';

// Legacy exports for backwards compatibility
export * from './editor';
export * from './toolbar';
export * from './floating-toolbar';
export * from './fixed-toolbar';

// Re-export common types
export type { EditorRef } from './editor/plate-editor';