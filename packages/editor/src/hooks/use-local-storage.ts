'use client';

import { useCallback, useEffect, useState } from 'react';

export interface UseLocalStorageOptions<T> {
  defaultValue?: T;
  serializer?: {
    read: (value: string) => T;
    write: (value: T) => string;
  };
  syncAcrossTabs?: boolean;
}

export interface UseLocalStorageReturn<T> {
  value: T;
  setValue: (value: T | ((prevValue: T) => T)) => void;
  removeValue: () => void;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Hook for managing localStorage with TypeScript support
 */
export function useLocalStorage<T>(
  key: string,
  options: UseLocalStorageOptions<T> = {}
): UseLocalStorageReturn<T> {
  const {
    defaultValue,
    serializer = {
      read: JSON.parse,
      write: JSON.stringify,
    },
    syncAcrossTabs = true,
  } = options;

  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return defaultValue as T;
    }

    try {
      const item = window.localStorage.getItem(key);
      if (item === null) {
        return defaultValue as T;
      }
      return serializer.read(item);
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return defaultValue as T;
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const setStoredValue = useCallback(
    (newValue: T | ((prevValue: T) => T)) => {
      try {
        setIsLoading(true);
        setError(null);

        const valueToStore = newValue instanceof Function ? newValue(value) : newValue;
        setValue(valueToStore);

        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, serializer.write(valueToStore));
        }
      } catch (error) {
        const errorObj = error instanceof Error ? error : new Error(String(error));
        setError(errorObj);
        console.error(`Error setting localStorage key "${key}":`, error);
      } finally {
        setIsLoading(false);
      }
    },
    [key, serializer, value]
  );

  const removeValue = useCallback(() => {
    try {
      setIsLoading(true);
      setError(null);

      setValue(defaultValue as T);

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }
    } catch (error) {
      const errorObj = error instanceof Error ? error : new Error(String(error));
      setError(errorObj);
      console.error(`Error removing localStorage key "${key}":`, error);
    } finally {
      setIsLoading(false);
    }
  }, [key, defaultValue]);

  // Listen for changes in other tabs
  useEffect(() => {
    if (!syncAcrossTabs || typeof window === 'undefined') {
      return;
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        try {
          setValue(serializer.read(e.newValue));
        } catch (error) {
          console.warn(`Error parsing localStorage change for key "${key}":`, error);
        }
      } else if (e.key === key && e.newValue === null) {
        setValue(defaultValue as T);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, defaultValue, serializer, syncAcrossTabs]);

  return {
    value,
    setValue: setStoredValue,
    removeValue,
    isLoading,
    error,
  };
}

/**
 * Hook for managing editor content in localStorage
 */
export function useEditorLocalStorage(
  editorId: string,
  defaultContent?: any[]
) {
  const key = `editor-content-${editorId}`;
  
  return useLocalStorage(key, {
    defaultValue: defaultContent || [{
      type: 'p',
      children: [{ text: '' }],
    }],
    syncAcrossTabs: false, // Avoid conflicts with multiple editor instances
  });
}

/**
 * Hook for managing editor settings in localStorage
 */
export function useEditorSettings<T extends Record<string, any>>(
  defaultSettings: T
) {
  const key = 'editor-settings';
  
  return useLocalStorage(key, {
    defaultValue: defaultSettings,
    syncAcrossTabs: true,
  });
}

/**
 * Hook for managing recent documents in localStorage
 */
export function useRecentDocuments() {
  const key = 'editor-recent-documents';
  
  interface RecentDocument {
    id: string;
    title: string;
    lastModified: number;
    preview?: string;
  }
  
  const { value: documents, setValue: setDocuments } = useLocalStorage<RecentDocument[]>(key, {
    defaultValue: [],
  });
  
  const addDocument = useCallback((document: Omit<RecentDocument, 'lastModified'>) => {
    setDocuments(prev => {
      const filtered = prev.filter(doc => doc.id !== document.id);
      const newDoc = { ...document, lastModified: Date.now() };
      return [newDoc, ...filtered].slice(0, 10); // Keep only 10 recent documents
    });
  }, [setDocuments]);
  
  const removeDocument = useCallback((id: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id));
  }, [setDocuments]);
  
  const clearDocuments = useCallback(() => {
    setDocuments([]);
  }, [setDocuments]);
  
  return {
    documents,
    addDocument,
    removeDocument,
    clearDocuments,
  };
}