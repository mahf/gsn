'use client';

import { useCallback, useMemo } from 'react';
import { usePlateEditor, PlateEditor } from '@platejs/react';
import type { EditorConfig, EditorInstance } from '../types';

export interface UseEditorOptions extends EditorConfig {
  id?: string;
  autoFocus?: boolean;
  readOnly?: boolean;
}

export interface UseEditorReturn {
  editor: PlateEditor;
  isReady: boolean;
  focus: () => void;
  blur: () => void;
  clear: () => void;
  reset: () => void;
}

/**
 * Hook for managing editor instance and basic operations
 */
export function useEditor({
  plugins = [],
  initialValue,
  value,
  onChange,
  id,
  autoFocus = false,
  readOnly = false,
  ...config
}: UseEditorOptions = {}): UseEditorReturn {
  const editor = usePlateEditor({
    plugins,
    value: value || initialValue,
    onChange,
    id,
    readOnly,
    ...config,
  });

  const isReady = useMemo(() => {
    return !!editor && editor.children.length > 0;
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

  const clear = useCallback(() => {
    if (editor && !readOnly) {
      editor.clear();
    }
  }, [editor, readOnly]);

  const reset = useCallback(() => {
    if (editor && !readOnly && initialValue) {
      editor.children = initialValue;
      editor.onChange();
    }
  }, [editor, readOnly, initialValue]);

  return {
    editor,
    isReady,
    focus,
    blur,
    clear,
    reset,
  };
}