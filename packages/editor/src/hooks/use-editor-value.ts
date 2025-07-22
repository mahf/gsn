'use client';

import { useCallback, useMemo } from 'react';
import { usePlateEditorState, usePlateSelectors } from '@platejs/react';

export interface UseEditorValueReturn {
  value: any[];
  html: string;
  markdown: string;
  plainText: string;
  json: string;
  isEmpty: boolean;
  setValue: (value: any[]) => void;
  insertText: (text: string) => void;
  insertHtml: (html: string) => void;
  insertMarkdown: (markdown: string) => void;
  replaceValue: (value: any[]) => void;
  appendValue: (value: any[]) => void;
  prependValue: (value: any[]) => void;
}

/**
 * Hook for managing editor value and content operations
 */
export function useEditorValue(): UseEditorValueReturn {
  const editor = usePlateEditorState();
  const value = usePlateSelectors().value();

  const isEmpty = useMemo(() => {
    if (!value || value.length === 0) return true;
    if (value.length === 1) {
      const firstNode = value[0];
      return !firstNode.children || firstNode.children.length === 0 || 
        (firstNode.children.length === 1 && !firstNode.children[0].text);
    }
    return false;
  }, [value]);

  const html = useMemo(() => {
    if (!editor || isEmpty) return '';
    try {
      // This would need to be implemented with proper serialization
      return JSON.stringify(value);
    } catch {
      return '';
    }
  }, [editor, value, isEmpty]);

  const markdown = useMemo(() => {
    if (!editor || isEmpty) return '';
    try {
      // This would need to be implemented with proper markdown serialization
      return JSON.stringify(value);
    } catch {
      return '';
    }
  }, [editor, value, isEmpty]);

  const plainText = useMemo(() => {
    if (!editor || isEmpty) return '';
    try {
      return editor.string({ at: [] });
    } catch {
      return '';
    }
  }, [editor, isEmpty]);

  const json = useMemo(() => {
    return JSON.stringify(value, null, 2);
  }, [value]);

  const setValue = useCallback((newValue: any[]) => {
    if (editor) {
      editor.children = newValue;
      editor.onChange();
    }
  }, [editor]);

  const insertText = useCallback((text: string) => {
    if (editor) {
      editor.insertText(text);
    }
  }, [editor]);

  const insertHtml = useCallback((html: string) => {
    if (editor) {
      // This would need to be implemented with proper HTML deserialization
      editor.insertText(html);
    }
  }, [editor]);

  const insertMarkdown = useCallback((markdown: string) => {
    if (editor) {
      // This would need to be implemented with proper Markdown deserialization
      editor.insertText(markdown);
    }
  }, [editor]);

  const replaceValue = useCallback((newValue: any[]) => {
    if (editor) {
      editor.children = newValue;
      editor.onChange();
    }
  }, [editor]);

  const appendValue = useCallback((appendValue: any[]) => {
    if (editor && appendValue.length > 0) {
      const currentValue = editor.children;
      editor.children = [...currentValue, ...appendValue];
      editor.onChange();
    }
  }, [editor]);

  const prependValue = useCallback((prependValue: any[]) => {
    if (editor && prependValue.length > 0) {
      const currentValue = editor.children;
      editor.children = [...prependValue, ...currentValue];
      editor.onChange();
    }
  }, [editor]);

  return {
    value,
    html,
    markdown,
    plainText,
    json,
    isEmpty,
    setValue,
    insertText,
    insertHtml,
    insertMarkdown,
    replaceValue,
    appendValue,
    prependValue,
  };
}