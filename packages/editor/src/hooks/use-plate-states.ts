'use client';

import { useMemo } from 'react';
import { usePlateSelectors, usePlateEditorState } from '@platejs/react';
import type { PlateEditor } from '@platejs/react';

export interface UsePlateStatesReturn {
  // Editor state
  editor: PlateEditor | null;
  value: any[];
  selection: any;
  
  // Editor status
  isReady: boolean;
  isFocused: boolean;
  isReadOnly: boolean;
  isEmpty: boolean;
  isDirty: boolean;
  
  // Selection state
  isCollapsed: boolean;
  isExpanded: boolean;
  selectedText: string;
  
  // Formatting state
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  isStrikethrough: boolean;
  isCode: boolean;
  
  // Block state
  currentBlockType: string;
  isHeading: boolean;
  isQuote: boolean;
  isCodeBlock: boolean;
  isList: boolean;
  
  // History state
  canUndo: boolean;
  canRedo: boolean;
  
  // Content metrics
  wordCount: number;
  characterCount: number;
  lineCount: number;
}

/**
 * Hook for accessing Plate editor states
 */
export function usePlateStatesHook(): UsePlateStatesReturn {
  const editor = usePlateEditorState();
  const value = usePlateSelectors().value();
  const selection = usePlateSelectors().selection();

  const isReady = useMemo(() => {
    return !!editor && editor.children.length > 0;
  }, [editor]);

  const isFocused = useMemo(() => {
    return !!editor?.isFocused;
  }, [editor]);

  const isReadOnly = useMemo(() => {
    return !!editor?.readOnly;
  }, [editor]);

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
    return !isEmpty;
  }, [isEmpty]);

  const isCollapsed = useMemo(() => {
    return !selection || (selection.anchor.path.join(',') === selection.focus.path.join(',') && 
                        selection.anchor.offset === selection.focus.offset);
  }, [selection]);

  const isExpanded = useMemo(() => {
    return !isCollapsed;
  }, [isCollapsed]);

  const selectedText = useMemo(() => {
    if (!editor || !selection || isCollapsed) return '';
    try {
      return editor.string(selection);
    } catch {
      return '';
    }
  }, [editor, selection, isCollapsed]);

  // Formatting states
  const isBold = useMemo(() => {
    return editor ? !!editor.marks?.bold : false;
  }, [editor]);

  const isItalic = useMemo(() => {
    return editor ? !!editor.marks?.italic : false;
  }, [editor]);

  const isUnderline = useMemo(() => {
    return editor ? !!editor.marks?.underline : false;
  }, [editor]);

  const isStrikethrough = useMemo(() => {
    return editor ? !!editor.marks?.strikethrough : false;
  }, [editor]);

  const isCode = useMemo(() => {
    return editor ? !!editor.marks?.code : false;
  }, [editor]);

  // Block states
  const currentBlockType = useMemo(() => {
    if (!editor || !selection) return 'p';
    try {
      const [match] = editor.nodes({
        at: selection,
        match: n => editor.isBlock(n),
      });
      return match ? (match[0] as any).type : 'p';
    } catch {
      return 'p';
    }
  }, [editor, selection]);

  const isHeading = useMemo(() => {
    return /^h[1-6]$/.test(currentBlockType);
  }, [currentBlockType]);

  const isQuote = useMemo(() => {
    return currentBlockType === 'blockquote';
  }, [currentBlockType]);

  const isCodeBlock = useMemo(() => {
    return currentBlockType === 'code_block';
  }, [currentBlockType]);

  const isList = useMemo(() => {
    return ['ul', 'ol', 'li'].includes(currentBlockType);
  }, [currentBlockType]);

  // History states
  const canUndo = useMemo(() => {
    return editor ? editor.history.undos.length > 0 : false;
  }, [editor]);

  const canRedo = useMemo(() => {
    return editor ? editor.history.redos.length > 0 : false;
  }, [editor]);

  // Content metrics
  const { wordCount, characterCount, lineCount } = useMemo(() => {
    if (!value) return { wordCount: 0, characterCount: 0, lineCount: 0 };
    
    const text = value
      .map(node => extractTextFromNode(node))
      .join('\n')
      .trim();
    
    const words = text ? text.split(/\s+/).filter(word => word.length > 0) : [];
    const lines = text ? text.split('\n').length : 0;
    
    return {
      wordCount: words.length,
      characterCount: text.length,
      lineCount: lines,
    };
  }, [value]);

  return {
    editor,
    value,
    selection,
    isReady,
    isFocused,
    isReadOnly,
    isEmpty,
    isDirty,
    isCollapsed,
    isExpanded,
    selectedText,
    isBold,
    isItalic,
    isUnderline,
    isStrikethrough,
    isCode,
    currentBlockType,
    isHeading,
    isQuote,
    isCodeBlock,
    isList,
    canUndo,
    canRedo,
    wordCount,
    characterCount,
    lineCount,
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