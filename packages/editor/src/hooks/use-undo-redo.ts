'use client';

import { useCallback, useMemo, useState } from 'react';
import { usePlateEditorState } from '@platejs/react';
import { useHotkey } from './use-hotkeys';

export interface UseUndoRedoOptions {
  enableHotkeys?: boolean;
  maxHistorySize?: number;
}

export interface UseUndoRedoReturn {
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  clearHistory: () => void;
  getHistorySize: () => { undos: number; redos: number };
  saveSnapshot: () => void;
}

/**
 * Hook for managing undo/redo operations
 */
export function useUndoRedo(options: UseUndoRedoOptions = {}): UseUndoRedoReturn {
  const { enableHotkeys = true, maxHistorySize = 100 } = options;
  const editor = usePlateEditorState();

  const canUndo = useMemo(() => {
    return editor?.history?.undos?.length > 0;
  }, [editor?.history?.undos]);

  const canRedo = useMemo(() => {
    return editor?.history?.redos?.length > 0;
  }, [editor?.history?.redos]);

  const undo = useCallback(() => {
    if (editor && canUndo) {
      editor.undo();
    }
  }, [editor, canUndo]);

  const redo = useCallback(() => {
    if (editor && canRedo) {
      editor.redo();
    }
  }, [editor, canRedo]);

  const clearHistory = useCallback(() => {
    if (editor?.history) {
      editor.history.undos = [];
      editor.history.redos = [];
    }
  }, [editor]);

  const getHistorySize = useCallback(() => {
    return {
      undos: editor?.history?.undos?.length || 0,
      redos: editor?.history?.redos?.length || 0,
    };
  }, [editor?.history]);

  const saveSnapshot = useCallback(() => {
    if (editor) {
      // Force save current state to history
      editor.writeHistory('undos', editor);
      
      // Limit history size
      if (editor.history.undos.length > maxHistorySize) {
        editor.history.undos = editor.history.undos.slice(-maxHistorySize);
      }
    }
  }, [editor, maxHistorySize]);

  // Register hotkeys
  useHotkey(
    'mod+z',
    undo,
    {
      enabled: enableHotkeys && canUndo,
      description: 'Undo',
    }
  );

  useHotkey(
    'mod+shift+z',
    redo,
    {
      enabled: enableHotkeys && canRedo,
      description: 'Redo',
    }
  );

  // Alternative redo hotkey for Windows/Linux
  useHotkey(
    'mod+y',
    redo,
    {
      enabled: enableHotkeys && canRedo,
      description: 'Redo (Alt)',
    }
  );

  return {
    canUndo,
    canRedo,
    undo,
    redo,
    clearHistory,
    getHistorySize,
    saveSnapshot,
  };
}

/**
 * Hook for managing custom undo/redo stack
 */
export function useCustomUndoRedo<T>(initialState: T) {
  const [history, setHistory] = useState<{
    past: T[];
    present: T;
    future: T[];
  }>(() => ({
    past: [],
    present: initialState,
    future: [],
  }));

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const undo = useCallback(() => {
    if (canUndo) {
      setHistory(currentHistory => {
        const { past, present, future } = currentHistory;
        const previous = past[past.length - 1];
        const newPast = past.slice(0, past.length - 1);
        
        return {
          past: newPast,
          present: previous,
          future: [present, ...future],
        };
      });
    }
  }, [canUndo]);

  const redo = useCallback(() => {
    if (canRedo) {
      setHistory(currentHistory => {
        const { past, present, future } = currentHistory;
        const next = future[0];
        const newFuture = future.slice(1);
        
        return {
          past: [...past, present],
          present: next,
          future: newFuture,
        };
      });
    }
  }, [canRedo]);

  const set = useCallback((newState: T) => {
    setHistory(currentHistory => ({
      past: [...currentHistory.past, currentHistory.present],
      present: newState,
      future: [],
    }));
  }, []);

  const reset = useCallback((newState: T) => {
    setHistory({
      past: [],
      present: newState,
      future: [],
    });
  }, []);

  const clear = useCallback(() => {
    setHistory(currentHistory => ({
      past: [],
      present: currentHistory.present,
      future: [],
    }));
  }, []);

  return {
    state: history.present,
    canUndo,
    canRedo,
    undo,
    redo,
    set,
    reset,
    clear,
  };
}