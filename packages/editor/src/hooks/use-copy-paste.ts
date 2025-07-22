'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePlateEditorState } from '@platejs/react';
import { useHotkey } from './use-hotkeys';

export interface UseCopyPasteOptions {
  enableHotkeys?: boolean;
  enableClipboardAPI?: boolean;
  onCopy?: (data: any) => void;
  onPaste?: (data: any) => void;
  onCut?: (data: any) => void;
}

export interface UseCopyPasteReturn {
  copy: () => Promise<void>;
  paste: () => Promise<void>;
  cut: () => Promise<void>;
  canCopy: boolean;
  canPaste: boolean;
  canCut: boolean;
  clipboardData: any;
  isClipboardSupported: boolean;
}

/**
 * Hook for managing copy/paste operations
 */
export function useCopyPaste(options: UseCopyPasteOptions = {}): UseCopyPasteReturn {
  const {
    enableHotkeys = true,
    enableClipboardAPI = true,
    onCopy,
    onPaste,
    onCut,
  } = options;

  const editor = usePlateEditorState();
  const [clipboardData, setClipboardData] = useState<any>(null);
  const [isClipboardSupported, setIsClipboardSupported] = useState(false);

  // Check clipboard API support
  useEffect(() => {
    setIsClipboardSupported(
      typeof navigator !== 'undefined' && 
      'clipboard' in navigator && 
      enableClipboardAPI
    );
  }, [enableClipboardAPI]);

  const canCopy = useCallback(() => {
    return !!editor?.selection && !editor.selection.isCollapsed;
  }, [editor]);

  const canPaste = useCallback(() => {
    return !!editor && !editor.readOnly;
  }, [editor]);

  const canCut = useCallback(() => {
    return canCopy() && canPaste();
  }, [canCopy, canPaste]);

  const copy = useCallback(async () => {
    if (!editor || !canCopy()) return;

    try {
      const selectedData = editor.getFragment();
      setClipboardData(selectedData);

      if (isClipboardSupported) {
        // Copy as HTML and plain text
        const html = editor.serializeHtml(selectedData);
        const text = editor.string(editor.selection);
        
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/html': new Blob([html], { type: 'text/html' }),
            'text/plain': new Blob([text], { type: 'text/plain' }),
          }),
        ]);
      } else {
        // Fallback for browsers without clipboard API
        const text = editor.string(editor.selection);
        await navigator.clipboard.writeText(text);
      }

      onCopy?.(selectedData);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  }, [editor, canCopy, isClipboardSupported, onCopy]);

  const paste = useCallback(async () => {
    if (!editor || !canPaste()) return;

    try {
      if (isClipboardSupported) {
        const clipboardItems = await navigator.clipboard.read();
        
        for (const item of clipboardItems) {
          // Try to get HTML first, then plain text
          if (item.types.includes('text/html')) {
            const blob = await item.getType('text/html');
            const html = await blob.text();
            editor.insertHtml(html);
            onPaste?.(html);
            return;
          } else if (item.types.includes('text/plain')) {
            const blob = await item.getType('text/plain');
            const text = await blob.text();
            editor.insertText(text);
            onPaste?.(text);
            return;
          }
        }
      } else {
        // Fallback for browsers without clipboard API
        const text = await navigator.clipboard.readText();
        editor.insertText(text);
        onPaste?.(text);
      }
    } catch (error) {
      console.error('Paste failed:', error);
      
      // Try to paste from internal clipboard data
      if (clipboardData) {
        editor.insertFragment(clipboardData);
        onPaste?.(clipboardData);
      }
    }
  }, [editor, canPaste, isClipboardSupported, clipboardData, onPaste]);

  const cut = useCallback(async () => {
    if (!editor || !canCut()) return;

    try {
      // First copy the selection
      await copy();
      
      // Then delete the selection
      editor.deleteFragment();
      
      onCut?.(clipboardData);
    } catch (error) {
      console.error('Cut failed:', error);
    }
  }, [editor, canCut, copy, clipboardData, onCut]);

  // Register hotkeys
  useHotkey(
    'mod+c',
    copy,
    {
      enabled: enableHotkeys && canCopy(),
      description: 'Copy',
    }
  );

  useHotkey(
    'mod+v',
    paste,
    {
      enabled: enableHotkeys && canPaste(),
      description: 'Paste',
    }
  );

  useHotkey(
    'mod+x',
    cut,
    {
      enabled: enableHotkeys && canCut(),
      description: 'Cut',
    }
  );

  return {
    copy,
    paste,
    cut,
    canCopy: canCopy(),
    canPaste: canPaste(),
    canCut: canCut(),
    clipboardData,
    isClipboardSupported,
  };
}

/**
 * Hook for managing clipboard text operations
 */
export function useClipboardText() {
  const [text, setText] = useState<string>('');
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported(
      typeof navigator !== 'undefined' && 'clipboard' in navigator
    );
  }, []);

  const copyText = useCallback(async (textToCopy: string) => {
    if (!isSupported) return false;
    
    try {
      await navigator.clipboard.writeText(textToCopy);
      setText(textToCopy);
      return true;
    } catch (error) {
      console.error('Copy text failed:', error);
      return false;
    }
  }, [isSupported]);

  const readText = useCallback(async () => {
    if (!isSupported) return '';
    
    try {
      const clipboardText = await navigator.clipboard.readText();
      setText(clipboardText);
      return clipboardText;
    } catch (error) {
      console.error('Read clipboard text failed:', error);
      return '';
    }
  }, [isSupported]);

  return {
    text,
    copyText,
    readText,
    isSupported,
  };
}