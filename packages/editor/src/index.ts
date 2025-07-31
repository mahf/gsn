// Unified Editor Library - Post Refactor
// This file provides the main exports for the unified @gsnjs/editor package

// Main editor components
export { PlateEditor } from './components/editor/plate-editor';
export { BasicEditor } from './templates/basic-editor';
export { RichEditor } from './templates/rich-editor';

// Registry UI components (from Plate)
export { Editor, EditorContainer } from './registry/ui/editor';
export { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from './registry/ui/toolbar';

// Editor variants (backwards compatible)
export { ClassicEditor } from './components/classic/classic-editor';
export { CommentEditor } from './components/comment/comment-editor';
export { DocumentEditor } from './components/document/document-editor';
export { MarkdownEditor } from './components/markdown/markdown-editor';

// Plugin configurations
export {
  classicEditorPlugins,
  commentEditorPlugins,
  documentEditorPlugins,
  markdownEditorPlugins,
  basicNodesPlugins,
  formattingPlugins,
  advancedPlugins,
  utilityPlugins,
} from './components/editor/editor-plugins';

// Core hooks
export { useCreateEditor } from './hooks/use-create-editor';
export { useEditor } from './hooks/use-editor';
export { useEditorState } from './hooks/use-editor-state';
export { useEditorValue } from './hooks/use-editor-value';

// Plugin hooks
export { useFormatting } from './hooks/use-formatting';
export { useUndoRedo } from './hooks/use-undo-redo';
export { useSearchReplace } from './hooks/use-search-replace';
export { useCopyPaste } from './hooks/use-copy-paste';
export { useDragDrop } from './hooks/use-drag-drop';
export { useCollaboration } from './hooks/use-collaboration';

// Utilities
export { cn } from './utils/cn';

// Type exports
export type * from './types';

// Backwards compatibility aliases
export { PlateEditor as Editor } from './components/editor/plate-editor';
export { BasicEditor as SimpleEditor } from './templates/basic-editor';
export { RichEditor as FullEditor } from './templates/rich-editor';

// Re-export Plate utilities
export {
  Plate,
  PlateProvider,
  createPlateEditor,
  usePlateEditor,
  useEditorRef,
  useEditorState,
  createPlugins,
} from '@platejs/react';

// Backwards compatibility exports
export * from './aliases';

// Re-export design system
export * from '@gsn/design';