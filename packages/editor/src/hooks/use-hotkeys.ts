'use client';

import { useCallback, useEffect } from 'react';
import { useHotkeys as useHotkeysLib } from 'react-hotkeys-hook';
import { usePlateEditorState } from '@platejs/react';

export interface HotkeyConfig {
  key: string;
  action: () => void;
  description?: string;
  enabled?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
}

export interface UseHotkeysOptions {
  enabled?: boolean;
  enableOnFormTags?: boolean;
  enableOnContentEditable?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
}

export interface UseHotkeysReturn {
  registerHotkey: (config: HotkeyConfig) => void;
  unregisterHotkey: (key: string) => void;
  enableHotkeys: () => void;
  disableHotkeys: () => void;
  getRegisteredHotkeys: () => HotkeyConfig[];
}

/**
 * Hook for managing editor hotkeys
 */
export function useHotkeys(
  hotkeys: HotkeyConfig[] = [],
  options: UseHotkeysOptions = {}
): UseHotkeysReturn {
  const editor = usePlateEditorState();
  const {
    enabled = true,
    enableOnFormTags = true,
    enableOnContentEditable = true,
    preventDefault = true,
    stopPropagation = true,
  } = options;

  // Register default editor hotkeys
  const defaultHotkeys: HotkeyConfig[] = [
    {
      key: 'mod+b',
      action: () => editor?.toggleMark?.('bold'),
      description: 'Toggle bold',
    },
    {
      key: 'mod+i',
      action: () => editor?.toggleMark?.('italic'),
      description: 'Toggle italic',
    },
    {
      key: 'mod+u',
      action: () => editor?.toggleMark?.('underline'),
      description: 'Toggle underline',
    },
    {
      key: 'mod+shift+x',
      action: () => editor?.toggleMark?.('strikethrough'),
      description: 'Toggle strikethrough',
    },
    {
      key: 'mod+e',
      action: () => editor?.toggleMark?.('code'),
      description: 'Toggle code',
    },
    {
      key: 'mod+z',
      action: () => editor?.undo?.(),
      description: 'Undo',
    },
    {
      key: 'mod+shift+z',
      action: () => editor?.redo?.(),
      description: 'Redo',
    },
    {
      key: 'mod+a',
      action: () => editor?.selectAll?.(),
      description: 'Select all',
    },
    {
      key: 'mod+1',
      action: () => editor?.toggleBlock?.('h1'),
      description: 'Toggle heading 1',
    },
    {
      key: 'mod+2',
      action: () => editor?.toggleBlock?.('h2'),
      description: 'Toggle heading 2',
    },
    {
      key: 'mod+3',
      action: () => editor?.toggleBlock?.('h3'),
      description: 'Toggle heading 3',
    },
    {
      key: 'mod+shift+.',
      action: () => editor?.toggleBlock?.('blockquote'),
      description: 'Toggle quote',
    },
    {
      key: 'mod+shift+c',
      action: () => editor?.toggleBlock?.('code_block'),
      description: 'Toggle code block',
    },
  ];

  const allHotkeys = [...defaultHotkeys, ...hotkeys];
  const registeredHotkeys = new Map<string, HotkeyConfig>();

  // Register hotkeys
  allHotkeys.forEach((hotkey) => {
    if (hotkey.enabled !== false) {
      useHotkeysLib(
        hotkey.key,
        (event) => {
          if (hotkey.preventDefault !== false && preventDefault) {
            event.preventDefault();
          }
          if (hotkey.stopPropagation !== false && stopPropagation) {
            event.stopPropagation();
          }
          hotkey.action();
        },
        {
          enabled: enabled && hotkey.enabled !== false,
          enableOnFormTags,
          enableOnContentEditable,
        }
      );
      registeredHotkeys.set(hotkey.key, hotkey);
    }
  });

  const registerHotkey = useCallback((config: HotkeyConfig) => {
    registeredHotkeys.set(config.key, config);
  }, []);

  const unregisterHotkey = useCallback((key: string) => {
    registeredHotkeys.delete(key);
  }, []);

  const enableHotkeys = useCallback(() => {
    // This would need to be implemented with the hotkeys library
  }, []);

  const disableHotkeys = useCallback(() => {
    // This would need to be implemented with the hotkeys library
  }, []);

  const getRegisteredHotkeys = useCallback(() => {
    return Array.from(registeredHotkeys.values());
  }, []);

  return {
    registerHotkey,
    unregisterHotkey,
    enableHotkeys,
    disableHotkeys,
    getRegisteredHotkeys,
  };
}

/**
 * Hook for registering a single hotkey
 */
export function useHotkey(
  key: string,
  action: () => void,
  options: UseHotkeysOptions & { description?: string } = {}
) {
  const { description, ...hotkeyOptions } = options;
  
  return useHotkeys(
    [{ key, action, description }],
    hotkeyOptions
  );
}