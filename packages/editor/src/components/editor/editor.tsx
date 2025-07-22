'use client';

import React, { forwardRef, useImperativeHandle } from 'react';
import { Plate, PlateProvider } from '@platejs/react';
import { useEditor } from '../../hooks/use-editor';
import { useEditorValue } from '../../hooks/use-editor-value';
import { useHotkeys } from '../../hooks/use-hotkeys';
import { useDragDrop } from '../../hooks/use-drag-drop';
import { cn } from '../../lib/utils';
import { Toolbar } from '../toolbar';
import { FloatingToolbar } from '../floating-toolbar';

export interface EditorProps {
  /** Initial value for the editor */
  value?: any;
  /** Default value for the editor */
  defaultValue?: any;
  /** Placeholder text */
  placeholder?: string;
  /** Whether the editor is read-only */
  readOnly?: boolean;
  /** Whether the editor is disabled */
  disabled?: boolean;
  /** Auto focus the editor on mount */
  autoFocus?: boolean;
  /** Maximum length of content */
  maxLength?: number;
  /** Custom CSS class */
  className?: string;
  /** Custom styles */
  style?: React.CSSProperties;
  /** Editor variant */
  variant?: 'default' | 'minimal' | 'full';
  /** Show toolbar */
  showToolbar?: boolean;
  /** Show floating toolbar */
  showFloatingToolbar?: boolean;
  /** Toolbar position */
  toolbarPosition?: 'top' | 'bottom';
  /** Custom toolbar */
  toolbar?: React.ReactNode;
  /** Custom floating toolbar */
  floatingToolbar?: React.ReactNode;
  /** Enable drag and drop */
  enableDragDrop?: boolean;
  /** Enable hotkeys */
  enableHotkeys?: boolean;
  /** Custom plugins */
  plugins?: any[];
  /** Editor configuration */
  config?: any;
  /** Callback when value changes */
  onChange?: (value: any) => void;
  /** Callback when editor is ready */
  onReady?: (editor: any) => void;
  /** Callback when editor gains focus */
  onFocus?: (event: React.FocusEvent) => void;
  /** Callback when editor loses focus */
  onBlur?: (event: React.FocusEvent) => void;
  /** Callback when key is pressed */
  onKeyDown?: (event: React.KeyboardEvent) => void;
  /** Callback when key is released */
  onKeyUp?: (event: React.KeyboardEvent) => void;
  /** Callback when content is pasted */
  onPaste?: (event: React.ClipboardEvent) => void;
  /** Callback when content is dropped */
  onDrop?: (event: React.DragEvent) => void;
}

export interface EditorRef {
  /** Get the editor instance */
  getEditor: () => any;
  /** Focus the editor */
  focus: () => void;
  /** Blur the editor */
  blur: () => void;
  /** Get the current value */
  getValue: () => any;
  /** Set the value */
  setValue: (value: any) => void;
  /** Get the content as HTML */
  getHTML: () => string;
  /** Get the content as Markdown */
  getMarkdown: () => string;
  /** Get the content as plain text */
  getPlainText: () => string;
  /** Get the content as JSON */
  getJSON: () => any;
  /** Check if the editor is empty */
  isEmpty: () => boolean;
  /** Clear the editor content */
  clear: () => void;
  /** Insert text at cursor */
  insertText: (text: string) => void;
  /** Insert HTML at cursor */
  insertHTML: (html: string) => void;
  /** Undo last action */
  undo: () => void;
  /** Redo last undone action */
  redo: () => void;
}

/**
 * Main Editor component
 */
export const Editor = forwardRef<EditorRef, EditorProps>((
  {
    value,
    defaultValue,
    placeholder = 'Start typing...',
    readOnly = false,
    disabled = false,
    autoFocus = false,
    maxLength,
    className,
    style,
    variant = 'default',
    showToolbar = true,
    showFloatingToolbar = true,
    toolbarPosition = 'top',
    toolbar,
    floatingToolbar,
    enableDragDrop = true,
    enableHotkeys = true,
    plugins = [],
    config = {},
    onChange,
    onReady,
    onFocus,
    onBlur,
    onKeyDown,
    onKeyUp,
    onPaste,
    onDrop,
  },
  ref
) => {
  // Initialize editor with hooks
  const { editor, isReady } = useEditor({
    value: value || defaultValue,
    plugins,
    config: {
      ...config,
      readOnly,
      placeholder,
      autoFocus,
      maxLength,
    },
    onChange,
    onReady,
  });

  // Editor value management
  const {
    value: editorValue,
    html,
    markdown,
    plainText,
    json,
    isEmpty,
    setValue,
    insertText,
    insertHTML,
    clear,
  } = useEditorValue({ editor });

  // Hotkeys
  useHotkeys({
    editor,
    enabled: enableHotkeys && !readOnly && !disabled,
  });

  // Drag and drop
  const { isDragging, isOver } = useDragDrop({
    editor,
    enabled: enableDragDrop && !readOnly && !disabled,
    onDrop,
  });

  // Expose editor methods via ref
  useImperativeHandle(ref, () => ({
    getEditor: () => editor,
    focus: () => editor?.focus(),
    blur: () => editor?.blur(),
    getValue: () => editorValue,
    setValue,
    getHTML: () => html,
    getMarkdown: () => markdown,
    getPlainText: () => plainText,
    getJSON: () => json,
    isEmpty,
    clear,
    insertText,
    insertHTML,
    undo: () => editor?.undo(),
    redo: () => editor?.redo(),
  }), [editor, editorValue, html, markdown, plainText, json, isEmpty, setValue, insertText, insertHTML, clear]);

  // Variant styles
  const variantClasses = {
    default: 'border border-gray-300 rounded-lg bg-white',
    minimal: 'border-none bg-transparent',
    full: 'border border-gray-300 rounded-lg bg-white shadow-lg',
  };

  // Editor container classes
  const editorClasses = cn(
    'relative overflow-hidden',
    variantClasses[variant],
    disabled && 'opacity-50 cursor-not-allowed',
    isDragging && 'ring-2 ring-blue-500',
    isOver && 'ring-2 ring-green-500',
    className
  );

  if (!isReady || !editor) {
    return (
      <div className={editorClasses} style={style}>
        <div className="flex items-center justify-center h-32 text-gray-500">
          Loading editor...
        </div>
      </div>
    );
  }

  return (
    <PlateProvider editor={editor}>
      <div className={editorClasses} style={style}>
        {/* Top Toolbar */}
        {showToolbar && toolbarPosition === 'top' && (
          <div className="border-b border-gray-200">
            {toolbar || <Toolbar />}
          </div>
        )}

        {/* Editor Content */}
        <div className="relative flex-1">
          <Plate
            editor={editor}
            readOnly={readOnly || disabled}
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            onKeyUp={onKeyUp}
            onPaste={onPaste}
          >
            <div
              className={cn(
                'min-h-[200px] p-4 focus:outline-none',
                'prose prose-sm max-w-none',
                '[&_*]:outline-none [&_*]:border-none',
                readOnly && 'cursor-default',
                disabled && 'pointer-events-none'
              )}
              data-plate-editor
              data-testid="editor-content"
            />
          </Plate>

          {/* Floating Toolbar */}
          {showFloatingToolbar && !readOnly && !disabled && (
            <FloatingToolbar>
              {floatingToolbar}
            </FloatingToolbar>
          )}

          {/* Placeholder */}
          {isEmpty && placeholder && (
            <div className="absolute top-4 left-4 text-gray-400 pointer-events-none select-none">
              {placeholder}
            </div>
          )}

          {/* Character count */}
          {maxLength && (
            <div className="absolute bottom-2 right-2 text-xs text-gray-400">
              {plainText.length} / {maxLength}
            </div>
          )}
        </div>

        {/* Bottom Toolbar */}
        {showToolbar && toolbarPosition === 'bottom' && (
          <div className="border-t border-gray-200">
            {toolbar || <Toolbar />}
          </div>
        )}
      </div>
    </PlateProvider>
  );
});

Editor.displayName = 'Editor';

/**
 * Simple editor without toolbar
 */
export const SimpleEditor = forwardRef<EditorRef, Omit<EditorProps, 'showToolbar' | 'showFloatingToolbar'>>(
  (props, ref) => (
    <Editor
      {...props}
      ref={ref}
      variant="minimal"
      showToolbar={false}
      showFloatingToolbar={false}
    />
  )
);

SimpleEditor.displayName = 'SimpleEditor';

/**
 * Full-featured editor with all toolbars
 */
export const FullEditor = forwardRef<EditorRef, EditorProps>(
  (props, ref) => (
    <Editor
      {...props}
      ref={ref}
      variant="full"
      showToolbar={true}
      showFloatingToolbar={true}
    />
  )
);

FullEditor.displayName = 'FullEditor';

/**
 * Read-only editor for displaying content
 */
export const ReadOnlyEditor = forwardRef<EditorRef, Omit<EditorProps, 'readOnly' | 'showToolbar' | 'showFloatingToolbar'>>(
  (props, ref) => (
    <Editor
      {...props}
      ref={ref}
      readOnly={true}
      showToolbar={false}
      showFloatingToolbar={false}
      enableHotkeys={false}
      enableDragDrop={false}
    />
  )
);

ReadOnlyEditor.displayName = 'ReadOnlyEditor';

// Export default editor
export default Editor;