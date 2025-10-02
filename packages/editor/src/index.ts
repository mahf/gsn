// Unified Editor Library - Post Refactor
// This file provides the main exports for the unified @gsnjs/editor package

// Main editor components
export { PlateEditor } from './components/editor/plate-editor';

// Editor variants (backwards compatible)
export { ClassicEditor } from './components/classic/classic-editor';
export { CommentEditor } from './components/comment/comment-editor';
export { DocumentEditor } from './components/document/document-editor';
export { MarkdownEditor } from './components/markdown/markdown-editor';

// Plugin configurations
export { EditorKit } from './components/editor/editor-kit';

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

// Re-export Plate utilities
export {
  Plate,
  PlateProvider,
  createPlateEditor,
  usePlateEditor,
  useEditorRef,
  useEditorState,
  createPlugins,
} from 'platejs/react';

// Re-export design system
export * from '@gsnjs/design';