// Export all components
export * from './components';

// Export specialized editors
export * from './classic';
export * from './document';
export * from './markdown';
export * from './comment';

// Export all hooks
export * from './hooks';

// Export all plugins
export * from './plugins';

// Export UI components
export * from './ui';

// Export utilities
export * from './utils';

// Export all types
export * from './types';

// Re-export main components for convenience
export {
  Editor,
  SimpleEditor,
  FullEditor,
  ReadOnlyEditor,
  type EditorProps,
  type EditorRef,
} from './components/editor';

export {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
  TextFormattingGroup,
  BlockFormattingGroup,
  ListFormattingGroup,
  HistoryGroup,
  DefaultToolbar,
  type ToolbarProps,
  type ToolbarButtonProps,
  type ToolbarGroupProps,
} from './components/toolbar';

export {
  FloatingToolbar,
  FloatingToolbarButton,
  FloatingToolbarSeparator,
  DefaultFloatingToolbar,
  type FloatingToolbarProps,
  type FloatingToolbarButtonProps,
} from './components/floating-toolbar';

// Re-export main hooks for convenience
export {
  useEditor,
  type UseEditorOptions,
  type UseEditorReturn,
} from './hooks/use-editor';

export {
  useEditorValue,
  type UseEditorValueOptions,
  type UseEditorValueReturn,
} from './hooks/use-editor-value';

export {
  useFormatting,
  type UseFormattingOptions,
  type UseFormattingReturn,
} from './hooks/use-formatting';

export {
  useUndoRedo,
  useCustomUndoRedo,
  type UseUndoRedoOptions,
  type UseUndoRedoReturn,
} from './hooks/use-undo-redo';

export {
  useLocalStorage,
  useEditorLocalStorage,
  useEditorSettings,
  useRecentDocuments,
  type UseLocalStorageOptions,
  type UseLocalStorageReturn,
} from './hooks/use-local-storage';

export {
  useSearchReplace,
  useSearch,
  type UseSearchReplaceOptions,
  type UseSearchReplaceReturn,
  type SearchOptions,
  type SearchResult,
} from './hooks/use-search-replace';

export {
  useCopyPaste,
  useClipboardText,
  type UseCopyPasteOptions,
  type UseCopyPasteReturn,
} from './hooks/use-copy-paste';

export {
  useDragDrop,
  useFileDrop,
  useImageDrop,
  type DragDropOptions,
  type DragDropState,
  type UseDragDropReturn,
} from './hooks/use-drag-drop';

export {
  useCollaboration,
  usePresence,
  type User,
  type CollaborationOptions,
  type CollaborationState,
  type UseCollaborationReturn,
} from './hooks/use-collaboration';

// Re-export design components
export * from '@gsn/design';

// Re-export commonly used Plate components
export {
  Plate,
  PlateProvider,
  PlateContent,
  createPlateEditor,
  usePlateEditor,
  useEditorRef,
  useEditorState,
  useElement,
  useSelected,
  useFocused,
  withPlate,
  withReact,
  withHistory,
  createPlugins,
  createBasicNodesPlugin,
  createBasicStylesPlugin,
  createAutoformatPlugin,
  createListPlugin,
  createLinkPlugin,
  createTablePlugin,
  createCodeBlockPlugin,
  createMediaPlugin,
  createMentionPlugin,
  createEmojiPlugin,
  createExcalidrawPlugin,
  createMathPlugin,
  createMarkdownPlugin,
  createCsvPlugin,
  createDocxPlugin,
  createJuicePlugin,
  createDndPlugin,
  createFindReplacePlugin,
  createFloatingPlugin,
  createIndentPlugin,
  createLayoutPlugin,
  createResizablePlugin,
  createSelectionPlugin,
  createSlashCommandPlugin,
  createSuggestionPlugin,
  createTabbablePlugin,
  createTogglePlugin,
  createYjsPlugin,
} from '@platejs/react';

// Re-export Slate types and utilities
export type {
  Editor,
  Element,
  Text,
  Node,
  Path,
  Point,
  Range,
  Selection,
  Transforms,
} from 'slate';

export {
  Editor as SlateEditor,
  Element as SlateElement,
  Text as SlateText,
  Node as SlateNode,
  Path as SlatePath,
  Point as SlatePoint,
  Range as SlateRange,
  Transforms as SlateTransforms,
} from 'slate';