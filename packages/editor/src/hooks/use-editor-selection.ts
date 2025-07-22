'use client';

import { useCallback, useMemo } from 'react';
import { usePlateEditorState, usePlateSelectors } from '@platejs/react';
import { Range, Point, Path } from 'slate';

export interface UseEditorSelectionReturn {
  selection: Range | null;
  isCollapsed: boolean;
  isExpanded: boolean;
  isBackward: boolean;
  anchor: Point | null;
  focus: Point | null;
  start: Point | null;
  end: Point | null;
  selectedText: string;
  selectAll: () => void;
  selectNone: () => void;
  selectRange: (range: Range) => void;
  selectPath: (path: Path) => void;
  moveToStart: () => void;
  moveToEnd: () => void;
}

/**
 * Hook for managing editor selection
 */
export function useEditorSelection(): UseEditorSelectionReturn {
  const editor = usePlateEditorState();
  const selection = usePlateSelectors().selection();

  const isCollapsed = useMemo(() => {
    return selection ? Range.isCollapsed(selection) : true;
  }, [selection]);

  const isExpanded = useMemo(() => {
    return !isCollapsed;
  }, [isCollapsed]);

  const isBackward = useMemo(() => {
    return selection ? Range.isBackward(selection) : false;
  }, [selection]);

  const anchor = useMemo(() => {
    return selection?.anchor || null;
  }, [selection]);

  const focus = useMemo(() => {
    return selection?.focus || null;
  }, [selection]);

  const start = useMemo(() => {
    return selection ? Range.start(selection) : null;
  }, [selection]);

  const end = useMemo(() => {
    return selection ? Range.end(selection) : null;
  }, [selection]);

  const selectedText = useMemo(() => {
    if (!editor || !selection || isCollapsed) return '';
    
    try {
      return editor.string(selection);
    } catch {
      return '';
    }
  }, [editor, selection, isCollapsed]);

  const selectAll = useCallback(() => {
    if (editor) {
      editor.selectAll();
    }
  }, [editor]);

  const selectNone = useCallback(() => {
    if (editor) {
      editor.deselect();
    }
  }, [editor]);

  const selectRange = useCallback((range: Range) => {
    if (editor) {
      editor.select(range);
    }
  }, [editor]);

  const selectPath = useCallback((path: Path) => {
    if (editor) {
      editor.select(path);
    }
  }, [editor]);

  const moveToStart = useCallback(() => {
    if (editor) {
      editor.moveToStart();
    }
  }, [editor]);

  const moveToEnd = useCallback(() => {
    if (editor) {
      editor.moveToEnd();
    }
  }, [editor]);

  return {
    selection,
    isCollapsed,
    isExpanded,
    isBackward,
    anchor,
    focus,
    start,
    end,
    selectedText,
    selectAll,
    selectNone,
    selectRange,
    selectPath,
    moveToStart,
    moveToEnd,
  };
}