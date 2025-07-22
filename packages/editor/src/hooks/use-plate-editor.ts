'use client';

import { useCallback, useMemo } from 'react';
import { usePlateEditor, usePlateEditorRef, usePlateEditorState } from '@platejs/react';
import type { PlateEditor } from '@platejs/react';
import type { EditorConfig } from '../types';

export interface UsePlateEditorOptions extends EditorConfig {
  id?: string;
  autoFocus?: boolean;
  readOnly?: boolean;
}

export interface UsePlateEditorReturn {
  editor: PlateEditor;
  editorRef: React.RefObject<PlateEditor>;
  isReady: boolean;
  isFocused: boolean;
  isReadOnly: boolean;
  focus: () => void;
  blur: () => void;
  toggle: () => void;
  enable: () => void;
  disable: () => void;
}

/**
 * Hook for managing Plate editor instance with advanced features
 */
export function usePlateEditorHook({
  plugins = [],
  initialValue,
  value,
  onChange,
  id,
  autoFocus = false,
  readOnly = false,
  ...config
}: UsePlateEditorOptions = {}): UsePlateEditorReturn {
  const editor = usePlateEditor({
    plugins,
    value: value || initialValue,
    onChange,
    id,
    readOnly,
    ...config,
  });

  const editorRef = usePlateEditorRef();
  const editorState = usePlateEditorState();

  const isReady = useMemo(() => {
    return !!editor && editor.children.length > 0;
  }, [editor]);

  const isFocused = useMemo(() => {
    return !!editorState?.isFocused;
  }, [editorState]);

  const isReadOnly = useMemo(() => {
    return !!editor?.readOnly;
  }, [editor]);

  const focus = useCallback(() => {
    if (editor && !readOnly) {
      editor.focus();
    }
  }, [editor, readOnly]);

  const blur = useCallback(() => {
    if (editor) {
      editor.blur();
    }
  }, [editor]);

  const toggle = useCallback(() => {
    if (isFocused) {
      blur();
    } else {
      focus();
    }
  }, [isFocused, focus, blur]);

  const enable = useCallback(() => {
    if (editor) {
      editor.readOnly = false;
    }
  }, [editor]);

  const disable = useCallback(() => {
    if (editor) {
      editor.readOnly = true;
    }
  }, [editor]);

  return {
    editor,
    editorRef,
    isReady,
    isFocused,
    isReadOnly,
    focus,
    blur,
    toggle,
    enable,
    disable,
  };
}