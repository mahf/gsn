'use client';

import { useCallback } from 'react';
import { usePlateActions } from '@platejs/react';
import type { PlateEditor } from '@platejs/react';

export interface UsePlateActionsReturn {
  // Editor actions
  focus: () => void;
  blur: () => void;
  clear: () => void;
  reset: () => void;
  
  // Selection actions
  selectAll: () => void;
  selectNone: () => void;
  
  // Content actions
  insertText: (text: string) => void;
  insertBreak: () => void;
  insertSoftBreak: () => void;
  
  // Formatting actions
  toggleBold: () => void;
  toggleItalic: () => void;
  toggleUnderline: () => void;
  toggleStrikethrough: () => void;
  toggleCode: () => void;
  
  // Block actions
  toggleHeading: (level: number) => void;
  toggleQuote: () => void;
  toggleCodeBlock: () => void;
  toggleList: (type: 'ul' | 'ol') => void;
  
  // History actions
  undo: () => void;
  redo: () => void;
  
  // Custom actions
  executeAction: (actionName: string, ...args: any[]) => void;
}

/**
 * Hook for accessing Plate editor actions
 */
export function usePlateActionsHook(): UsePlateActionsReturn {
  const actions = usePlateActions();

  const focus = useCallback(() => {
    actions.focus();
  }, [actions]);

  const blur = useCallback(() => {
    actions.blur();
  }, [actions]);

  const clear = useCallback(() => {
    actions.clear();
  }, [actions]);

  const reset = useCallback(() => {
    actions.reset();
  }, [actions]);

  const selectAll = useCallback(() => {
    actions.selectAll();
  }, [actions]);

  const selectNone = useCallback(() => {
    actions.selectNone();
  }, [actions]);

  const insertText = useCallback((text: string) => {
    actions.insertText(text);
  }, [actions]);

  const insertBreak = useCallback(() => {
    actions.insertBreak();
  }, [actions]);

  const insertSoftBreak = useCallback(() => {
    actions.insertSoftBreak();
  }, [actions]);

  const toggleBold = useCallback(() => {
    actions.toggleMark('bold');
  }, [actions]);

  const toggleItalic = useCallback(() => {
    actions.toggleMark('italic');
  }, [actions]);

  const toggleUnderline = useCallback(() => {
    actions.toggleMark('underline');
  }, [actions]);

  const toggleStrikethrough = useCallback(() => {
    actions.toggleMark('strikethrough');
  }, [actions]);

  const toggleCode = useCallback(() => {
    actions.toggleMark('code');
  }, [actions]);

  const toggleHeading = useCallback((level: number) => {
    actions.toggleBlock(`h${level}`);
  }, [actions]);

  const toggleQuote = useCallback(() => {
    actions.toggleBlock('blockquote');
  }, [actions]);

  const toggleCodeBlock = useCallback(() => {
    actions.toggleBlock('code_block');
  }, [actions]);

  const toggleList = useCallback((type: 'ul' | 'ol') => {
    actions.toggleBlock(type === 'ul' ? 'ul' : 'ol');
  }, [actions]);

  const undo = useCallback(() => {
    actions.undo();
  }, [actions]);

  const redo = useCallback(() => {
    actions.redo();
  }, [actions]);

  const executeAction = useCallback((actionName: string, ...args: any[]) => {
    if (typeof actions[actionName] === 'function') {
      actions[actionName](...args);
    }
  }, [actions]);

  return {
    focus,
    blur,
    clear,
    reset,
    selectAll,
    selectNone,
    insertText,
    insertBreak,
    insertSoftBreak,
    toggleBold,
    toggleItalic,
    toggleUnderline,
    toggleStrikethrough,
    toggleCode,
    toggleHeading,
    toggleQuote,
    toggleCodeBlock,
    toggleList,
    undo,
    redo,
    executeAction,
  };
}