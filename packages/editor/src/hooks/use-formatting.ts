'use client';

import { useCallback } from 'react';
import { usePlateEditorState } from '@platejs/react';
import { useHotkeys } from './use-hotkeys';

export interface UseFormattingOptions {
  enableHotkeys?: boolean;
  onFormatChange?: (format: string, value: boolean) => void;
}

export interface UseFormattingReturn {
  // Text formatting
  toggleBold: () => void;
  toggleItalic: () => void;
  toggleUnderline: () => void;
  toggleStrikethrough: () => void;
  toggleCode: () => void;
  toggleSuperscript: () => void;
  toggleSubscript: () => void;
  
  // Text alignment
  alignLeft: () => void;
  alignCenter: () => void;
  alignRight: () => void;
  alignJustify: () => void;
  
  // Lists
  toggleBulletList: () => void;
  toggleNumberedList: () => void;
  toggleTaskList: () => void;
  
  // Headings
  setHeading: (level: 1 | 2 | 3 | 4 | 5 | 6) => void;
  toggleHeading1: () => void;
  toggleHeading2: () => void;
  toggleHeading3: () => void;
  
  // Block formatting
  toggleBlockquote: () => void;
  toggleCodeBlock: () => void;
  insertHorizontalRule: () => void;
  
  // Text color and highlighting
  setTextColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  
  // Font formatting
  setFontSize: (size: string) => void;
  setFontFamily: (family: string) => void;
  
  // Clear formatting
  clearFormatting: () => void;
  
  // Format state checks
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  isStrikethrough: boolean;
  isCode: boolean;
  isSuperscript: boolean;
  isSubscript: boolean;
  currentAlignment: 'left' | 'center' | 'right' | 'justify';
  currentHeadingLevel: number | null;
  isBulletList: boolean;
  isNumberedList: boolean;
  isTaskList: boolean;
  isBlockquote: boolean;
  isCodeBlock: boolean;
}

/**
 * Hook for managing text and block formatting
 */
export function useFormatting(options: UseFormattingOptions = {}): UseFormattingReturn {
  const {
    enableHotkeys = true,
    onFormatChange,
  } = options;

  const editor = usePlateEditorState();

  // Text formatting functions
  const toggleBold = useCallback(() => {
    if (!editor) return;
    editor.toggleMark('bold');
    onFormatChange?.('bold', editor.isMarkActive('bold'));
  }, [editor, onFormatChange]);

  const toggleItalic = useCallback(() => {
    if (!editor) return;
    editor.toggleMark('italic');
    onFormatChange?.('italic', editor.isMarkActive('italic'));
  }, [editor, onFormatChange]);

  const toggleUnderline = useCallback(() => {
    if (!editor) return;
    editor.toggleMark('underline');
    onFormatChange?.('underline', editor.isMarkActive('underline'));
  }, [editor, onFormatChange]);

  const toggleStrikethrough = useCallback(() => {
    if (!editor) return;
    editor.toggleMark('strikethrough');
    onFormatChange?.('strikethrough', editor.isMarkActive('strikethrough'));
  }, [editor, onFormatChange]);

  const toggleCode = useCallback(() => {
    if (!editor) return;
    editor.toggleMark('code');
    onFormatChange?.('code', editor.isMarkActive('code'));
  }, [editor, onFormatChange]);

  const toggleSuperscript = useCallback(() => {
    if (!editor) return;
    editor.toggleMark('superscript');
    onFormatChange?.('superscript', editor.isMarkActive('superscript'));
  }, [editor, onFormatChange]);

  const toggleSubscript = useCallback(() => {
    if (!editor) return;
    editor.toggleMark('subscript');
    onFormatChange?.('subscript', editor.isMarkActive('subscript'));
  }, [editor, onFormatChange]);

  // Text alignment functions
  const alignLeft = useCallback(() => {
    if (!editor) return;
    editor.setAlign('left');
    onFormatChange?.('align', 'left');
  }, [editor, onFormatChange]);

  const alignCenter = useCallback(() => {
    if (!editor) return;
    editor.setAlign('center');
    onFormatChange?.('align', 'center');
  }, [editor, onFormatChange]);

  const alignRight = useCallback(() => {
    if (!editor) return;
    editor.setAlign('right');
    onFormatChange?.('align', 'right');
  }, [editor, onFormatChange]);

  const alignJustify = useCallback(() => {
    if (!editor) return;
    editor.setAlign('justify');
    onFormatChange?.('align', 'justify');
  }, [editor, onFormatChange]);

  // List functions
  const toggleBulletList = useCallback(() => {
    if (!editor) return;
    editor.toggleList('ul');
    onFormatChange?.('bulletList', editor.isListActive('ul'));
  }, [editor, onFormatChange]);

  const toggleNumberedList = useCallback(() => {
    if (!editor) return;
    editor.toggleList('ol');
    onFormatChange?.('numberedList', editor.isListActive('ol'));
  }, [editor, onFormatChange]);

  const toggleTaskList = useCallback(() => {
    if (!editor) return;
    editor.toggleList('task');
    onFormatChange?.('taskList', editor.isListActive('task'));
  }, [editor, onFormatChange]);

  // Heading functions
  const setHeading = useCallback((level: 1 | 2 | 3 | 4 | 5 | 6) => {
    if (!editor) return;
    editor.toggleBlock(`h${level}`);
    onFormatChange?.('heading', level);
  }, [editor, onFormatChange]);

  const toggleHeading1 = useCallback(() => setHeading(1), [setHeading]);
  const toggleHeading2 = useCallback(() => setHeading(2), [setHeading]);
  const toggleHeading3 = useCallback(() => setHeading(3), [setHeading]);

  // Block formatting functions
  const toggleBlockquote = useCallback(() => {
    if (!editor) return;
    editor.toggleBlock('blockquote');
    onFormatChange?.('blockquote', editor.isBlockActive('blockquote'));
  }, [editor, onFormatChange]);

  const toggleCodeBlock = useCallback(() => {
    if (!editor) return;
    editor.toggleBlock('code_block');
    onFormatChange?.('codeBlock', editor.isBlockActive('code_block'));
  }, [editor, onFormatChange]);

  const insertHorizontalRule = useCallback(() => {
    if (!editor) return;
    editor.insertNode({ type: 'hr', children: [{ text: '' }] });
    onFormatChange?.('horizontalRule', true);
  }, [editor, onFormatChange]);

  // Color functions
  const setTextColor = useCallback((color: string) => {
    if (!editor) return;
    editor.addMark('color', color);
    onFormatChange?.('textColor', color);
  }, [editor, onFormatChange]);

  const setBackgroundColor = useCallback((color: string) => {
    if (!editor) return;
    editor.addMark('backgroundColor', color);
    onFormatChange?.('backgroundColor', color);
  }, [editor, onFormatChange]);

  // Font functions
  const setFontSize = useCallback((size: string) => {
    if (!editor) return;
    editor.addMark('fontSize', size);
    onFormatChange?.('fontSize', size);
  }, [editor, onFormatChange]);

  const setFontFamily = useCallback((family: string) => {
    if (!editor) return;
    editor.addMark('fontFamily', family);
    onFormatChange?.('fontFamily', family);
  }, [editor, onFormatChange]);

  // Clear formatting
  const clearFormatting = useCallback(() => {
    if (!editor) return;
    editor.removeMarks();
    onFormatChange?.('clear', true);
  }, [editor, onFormatChange]);

  // Register hotkeys
  useHotkeys([
    {
      key: 'mod+b',
      handler: toggleBold,
      enabled: enableHotkeys,
      description: 'Toggle bold',
    },
    {
      key: 'mod+i',
      handler: toggleItalic,
      enabled: enableHotkeys,
      description: 'Toggle italic',
    },
    {
      key: 'mod+u',
      handler: toggleUnderline,
      enabled: enableHotkeys,
      description: 'Toggle underline',
    },
    {
      key: 'mod+shift+s',
      handler: toggleStrikethrough,
      enabled: enableHotkeys,
      description: 'Toggle strikethrough',
    },
    {
      key: 'mod+e',
      handler: toggleCode,
      enabled: enableHotkeys,
      description: 'Toggle code',
    },
    {
      key: 'mod+shift+l',
      handler: alignLeft,
      enabled: enableHotkeys,
      description: 'Align left',
    },
    {
      key: 'mod+shift+e',
      handler: alignCenter,
      enabled: enableHotkeys,
      description: 'Align center',
    },
    {
      key: 'mod+shift+r',
      handler: alignRight,
      enabled: enableHotkeys,
      description: 'Align right',
    },
    {
      key: 'mod+shift+8',
      handler: toggleBulletList,
      enabled: enableHotkeys,
      description: 'Toggle bullet list',
    },
    {
      key: 'mod+shift+7',
      handler: toggleNumberedList,
      enabled: enableHotkeys,
      description: 'Toggle numbered list',
    },
    {
      key: 'mod+1',
      handler: toggleHeading1,
      enabled: enableHotkeys,
      description: 'Toggle heading 1',
    },
    {
      key: 'mod+2',
      handler: toggleHeading2,
      enabled: enableHotkeys,
      description: 'Toggle heading 2',
    },
    {
      key: 'mod+3',
      handler: toggleHeading3,
      enabled: enableHotkeys,
      description: 'Toggle heading 3',
    },
    {
      key: 'mod+shift+.',
      handler: toggleBlockquote,
      enabled: enableHotkeys,
      description: 'Toggle blockquote',
    },
    {
      key: 'mod+shift+c',
      handler: toggleCodeBlock,
      enabled: enableHotkeys,
      description: 'Toggle code block',
    },
    {
      key: 'mod+\\',
      handler: clearFormatting,
      enabled: enableHotkeys,
      description: 'Clear formatting',
    },
  ]);

  // Get current format states
  const isBold = editor?.isMarkActive('bold') ?? false;
  const isItalic = editor?.isMarkActive('italic') ?? false;
  const isUnderline = editor?.isMarkActive('underline') ?? false;
  const isStrikethrough = editor?.isMarkActive('strikethrough') ?? false;
  const isCode = editor?.isMarkActive('code') ?? false;
  const isSuperscript = editor?.isMarkActive('superscript') ?? false;
  const isSubscript = editor?.isMarkActive('subscript') ?? false;
  
  const currentAlignment = editor?.getAlignment() ?? 'left';
  const currentHeadingLevel = editor?.getCurrentHeadingLevel() ?? null;
  
  const isBulletList = editor?.isListActive('ul') ?? false;
  const isNumberedList = editor?.isListActive('ol') ?? false;
  const isTaskList = editor?.isListActive('task') ?? false;
  
  const isBlockquote = editor?.isBlockActive('blockquote') ?? false;
  const isCodeBlock = editor?.isBlockActive('code_block') ?? false;

  return {
    // Text formatting
    toggleBold,
    toggleItalic,
    toggleUnderline,
    toggleStrikethrough,
    toggleCode,
    toggleSuperscript,
    toggleSubscript,
    
    // Text alignment
    alignLeft,
    alignCenter,
    alignRight,
    alignJustify,
    
    // Lists
    toggleBulletList,
    toggleNumberedList,
    toggleTaskList,
    
    // Headings
    setHeading,
    toggleHeading1,
    toggleHeading2,
    toggleHeading3,
    
    // Block formatting
    toggleBlockquote,
    toggleCodeBlock,
    insertHorizontalRule,
    
    // Text color and highlighting
    setTextColor,
    setBackgroundColor,
    
    // Font formatting
    setFontSize,
    setFontFamily,
    
    // Clear formatting
    clearFormatting,
    
    // Format state checks
    isBold,
    isItalic,
    isUnderline,
    isStrikethrough,
    isCode,
    isSuperscript,
    isSubscript,
    currentAlignment,
    currentHeadingLevel,
    isBulletList,
    isNumberedList,
    isTaskList,
    isBlockquote,
    isCodeBlock,
  };
}