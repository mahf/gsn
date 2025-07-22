'use client';

import { useCallback, useMemo } from 'react';
import { usePlateEditorState, usePlateSelectors } from '@platejs/react';
import type { EditorInstance } from '../types';

export interface UseEditorStateReturn {
  value: any[];
  selection: any;
  isEditing: boolean;
  isDirty: boolean;
  isEmpty: boolean;
  wordCount: number;
  characterCount: number;
  setValue: (value: any[]) => void;
  setSelection: (selection: any) => void;
}

/**
 * Hook for managing editor state and content
 */
export function useEditorState(): UseEditorStateReturn {
  const editor = usePlateEditorState();
  const value = usePlateSelectors().value();
  const selection = usePlateSelectors().selection();

  const isEditing = useMemo(() => {
    return !!selection && !!editor?.isFocused;
  }, [selection, editor]);

  const isEmpty = useMemo(() => {
    if (!value || value.length === 0) return true;
    if (value.length === 1) {
      const firstNode = value[0];
      return !firstNode.children || firstNode.children.length === 0 || 
        (firstNode.children.length === 1 && !firstNode.children[0].text);
    }
    return false;
  }, [value]);

  const isDirty = useMemo(() => {
    // This would need to be implemented based on your specific needs
    // For now, we'll consider it dirty if it's not empty
    return !isEmpty;
  }, [isEmpty]);

  const { wordCount, characterCount } = useMemo(() => {
    if (!value) return { wordCount: 0, characterCount: 0 };
    
    const text = value
      .map(node => extractTextFromNode(node))
      .join(' ')
      .trim();
    
    const words = text ? text.split(/\s+/).filter(word => word.length > 0) : [];
    
    return {
      wordCount: words.length,
      characterCount: text.length,
    };
  }, [value]);

  const setValue = useCallback((newValue: any[]) => {
    if (editor) {
      editor.children = newValue;
      editor.onChange();
    }
  }, [editor]);

  const setSelection = useCallback((newSelection: any) => {
    if (editor) {
      editor.selection = newSelection;
    }
  }, [editor]);

  return {
    value,
    selection,
    isEditing,
    isDirty,
    isEmpty,
    wordCount,
    characterCount,
    setValue,
    setSelection,
  };
}

// Helper function to extract text from a node recursively
function extractTextFromNode(node: any): string {
  if (typeof node === 'string') return node;
  if (node.text) return node.text;
  if (node.children) {
    return node.children.map(extractTextFromNode).join('');
  }
  return '';
}