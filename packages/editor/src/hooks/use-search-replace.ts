'use client';

import { useCallback, useState, useEffect } from 'react';
import { usePlateEditorState } from '@platejs/react';
import { useHotkeys } from './use-hotkeys';

export interface SearchOptions {
  caseSensitive?: boolean;
  wholeWord?: boolean;
  regex?: boolean;
  wrap?: boolean;
}

export interface SearchResult {
  index: number;
  start: number;
  end: number;
  text: string;
  path: number[];
}

export interface UseSearchReplaceOptions {
  enableHotkeys?: boolean;
  highlightMatches?: boolean;
  onSearchStart?: () => void;
  onSearchEnd?: () => void;
  onMatch?: (result: SearchResult) => void;
  onReplace?: (oldText: string, newText: string) => void;
}

export interface UseSearchReplaceReturn {
  // Search state
  searchTerm: string;
  replaceTerm: string;
  searchOptions: SearchOptions;
  isSearching: boolean;
  
  // Search results
  matches: SearchResult[];
  currentMatchIndex: number;
  totalMatches: number;
  
  // Search actions
  setSearchTerm: (term: string) => void;
  setReplaceTerm: (term: string) => void;
  setSearchOptions: (options: Partial<SearchOptions>) => void;
  
  // Search operations
  search: (term?: string) => void;
  findNext: () => void;
  findPrevious: () => void;
  replace: () => void;
  replaceAll: () => void;
  clearSearch: () => void;
  
  // Search navigation
  goToMatch: (index: number) => void;
  
  // Search utilities
  hasMatches: boolean;
  canFindNext: boolean;
  canFindPrevious: boolean;
  canReplace: boolean;
}

/**
 * Hook for managing search and replace functionality
 */
export function useSearchReplace(options: UseSearchReplaceOptions = {}): UseSearchReplaceReturn {
  const {
    enableHotkeys = true,
    highlightMatches = true,
    onSearchStart,
    onSearchEnd,
    onMatch,
    onReplace,
  } = options;

  const editor = usePlateEditorState();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [replaceTerm, setReplaceTerm] = useState('');
  const [searchOptions, setSearchOptions] = useState<SearchOptions>({
    caseSensitive: false,
    wholeWord: false,
    regex: false,
    wrap: true,
  });
  const [isSearching, setIsSearching] = useState(false);
  const [matches, setMatches] = useState<SearchResult[]>([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(-1);

  // Search function
  const search = useCallback((term?: string) => {
    const searchQuery = term ?? searchTerm;
    if (!editor || !searchQuery) {
      setMatches([]);
      setCurrentMatchIndex(-1);
      return;
    }

    setIsSearching(true);
    onSearchStart?.();

    try {
      const content = editor.string();
      const results: SearchResult[] = [];
      
      let searchRegex: RegExp;
      
      if (searchOptions.regex) {
        try {
          searchRegex = new RegExp(
            searchQuery,
            searchOptions.caseSensitive ? 'g' : 'gi'
          );
        } catch (error) {
          console.error('Invalid regex pattern:', error);
          setIsSearching(false);
          return;
        }
      } else {
        const escapedQuery = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const pattern = searchOptions.wholeWord 
          ? `\\b${escapedQuery}\\b` 
          : escapedQuery;
        searchRegex = new RegExp(
          pattern,
          searchOptions.caseSensitive ? 'g' : 'gi'
        );
      }

      let match;
      let index = 0;
      
      while ((match = searchRegex.exec(content)) !== null) {
        results.push({
          index,
          start: match.index,
          end: match.index + match[0].length,
          text: match[0],
          path: [], // TODO: Calculate actual path in document tree
        });
        
        index++;
        
        // Prevent infinite loop with zero-width matches
        if (match[0].length === 0) {
          searchRegex.lastIndex++;
        }
      }

      setMatches(results);
      setCurrentMatchIndex(results.length > 0 ? 0 : -1);
      
      if (results.length > 0) {
        onMatch?.(results[0]);
        goToMatch(0);
      }
      
      // Highlight matches if enabled
      if (highlightMatches && results.length > 0) {
        highlightSearchMatches(results);
      }
      
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsSearching(false);
      onSearchEnd?.();
    }
  }, [editor, searchTerm, searchOptions, highlightMatches, onSearchStart, onSearchEnd, onMatch]);

  // Find next match
  const findNext = useCallback(() => {
    if (matches.length === 0) return;
    
    const nextIndex = searchOptions.wrap 
      ? (currentMatchIndex + 1) % matches.length
      : Math.min(currentMatchIndex + 1, matches.length - 1);
    
    setCurrentMatchIndex(nextIndex);
    goToMatch(nextIndex);
    onMatch?.(matches[nextIndex]);
  }, [matches, currentMatchIndex, searchOptions.wrap, onMatch]);

  // Find previous match
  const findPrevious = useCallback(() => {
    if (matches.length === 0) return;
    
    const prevIndex = searchOptions.wrap 
      ? (currentMatchIndex - 1 + matches.length) % matches.length
      : Math.max(currentMatchIndex - 1, 0);
    
    setCurrentMatchIndex(prevIndex);
    goToMatch(prevIndex);
    onMatch?.(matches[prevIndex]);
  }, [matches, currentMatchIndex, searchOptions.wrap, onMatch]);

  // Go to specific match
  const goToMatch = useCallback((index: number) => {
    if (!editor || index < 0 || index >= matches.length) return;
    
    const match = matches[index];
    
    // Create selection at match position
    const start = editor.start([]);
    const matchStart = editor.move(start, match.start);
    const matchEnd = editor.move(start, match.end);
    
    editor.select({
      anchor: matchStart,
      focus: matchEnd,
    });
    
    // Scroll to match
    editor.scrollIntoView();
  }, [editor, matches]);

  // Replace current match
  const replace = useCallback(() => {
    if (!editor || currentMatchIndex < 0 || currentMatchIndex >= matches.length) return;
    
    const match = matches[currentMatchIndex];
    const oldText = match.text;
    
    // Replace the text
    editor.insertText(replaceTerm);
    
    onReplace?.(oldText, replaceTerm);
    
    // Re-search to update matches
    setTimeout(() => search(), 0);
  }, [editor, matches, currentMatchIndex, replaceTerm, onReplace, search]);

  // Replace all matches
  const replaceAll = useCallback(() => {
    if (!editor || matches.length === 0) return;
    
    const replacements = matches.length;
    
    // Replace from end to start to maintain correct positions
    for (let i = matches.length - 1; i >= 0; i--) {
      const match = matches[i];
      const start = editor.start([]);
      const matchStart = editor.move(start, match.start);
      const matchEnd = editor.move(start, match.end);
      
      editor.select({
        anchor: matchStart,
        focus: matchEnd,
      });
      
      editor.insertText(replaceTerm);
    }
    
    onReplace?.(`${replacements} matches`, replaceTerm);
    
    // Clear search after replace all
    clearSearch();
  }, [editor, matches, replaceTerm, onReplace]);

  // Clear search
  const clearSearch = useCallback(() => {
    setSearchTerm('');
    setMatches([]);
    setCurrentMatchIndex(-1);
    
    // Remove highlights
    if (highlightMatches) {
      clearSearchHighlights();
    }
  }, [highlightMatches]);

  // Highlight search matches
  const highlightSearchMatches = useCallback((searchMatches: SearchResult[]) => {
    if (!editor) return;
    
    // TODO: Implement highlighting using Plate's decoration system
    // This would involve adding search highlight decorations to the editor
  }, [editor]);

  // Clear search highlights
  const clearSearchHighlights = useCallback(() => {
    if (!editor) return;
    
    // TODO: Implement clearing highlights
  }, [editor]);

  // Update search options
  const updateSearchOptions = useCallback((newOptions: Partial<SearchOptions>) => {
    setSearchOptions(prev => ({ ...prev, ...newOptions }));
    
    // Re-search if there's a search term
    if (searchTerm) {
      setTimeout(() => search(), 0);
    }
  }, [searchTerm, search]);

  // Register hotkeys
  useHotkeys([
    {
      key: 'mod+f',
      handler: () => {
        // Focus search input (would need to be implemented in UI)
        console.log('Open search');
      },
      enabled: enableHotkeys,
      description: 'Open search',
    },
    {
      key: 'mod+h',
      handler: () => {
        // Focus replace input (would need to be implemented in UI)
        console.log('Open replace');
      },
      enabled: enableHotkeys,
      description: 'Open replace',
    },
    {
      key: 'f3',
      handler: findNext,
      enabled: enableHotkeys && matches.length > 0,
      description: 'Find next',
    },
    {
      key: 'shift+f3',
      handler: findPrevious,
      enabled: enableHotkeys && matches.length > 0,
      description: 'Find previous',
    },
    {
      key: 'mod+g',
      handler: findNext,
      enabled: enableHotkeys && matches.length > 0,
      description: 'Find next',
    },
    {
      key: 'mod+shift+g',
      handler: findPrevious,
      enabled: enableHotkeys && matches.length > 0,
      description: 'Find previous',
    },
    {
      key: 'escape',
      handler: clearSearch,
      enabled: enableHotkeys && (searchTerm !== '' || matches.length > 0),
      description: 'Clear search',
    },
  ]);

  // Auto-search when search term or options change
  useEffect(() => {
    if (searchTerm) {
      const timeoutId = setTimeout(() => search(), 300); // Debounce search
      return () => clearTimeout(timeoutId);
    } else {
      setMatches([]);
      setCurrentMatchIndex(-1);
    }
  }, [searchTerm, searchOptions, search]);

  const totalMatches = matches.length;
  const hasMatches = totalMatches > 0;
  const canFindNext = hasMatches && (searchOptions.wrap || currentMatchIndex < totalMatches - 1);
  const canFindPrevious = hasMatches && (searchOptions.wrap || currentMatchIndex > 0);
  const canReplace = hasMatches && currentMatchIndex >= 0 && !editor?.readOnly;

  return {
    // Search state
    searchTerm,
    replaceTerm,
    searchOptions,
    isSearching,
    
    // Search results
    matches,
    currentMatchIndex,
    totalMatches,
    
    // Search actions
    setSearchTerm,
    setReplaceTerm,
    setSearchOptions: updateSearchOptions,
    
    // Search operations
    search,
    findNext,
    findPrevious,
    replace,
    replaceAll,
    clearSearch,
    
    // Search navigation
    goToMatch,
    
    // Search utilities
    hasMatches,
    canFindNext,
    canFindPrevious,
    canReplace,
  };
}

/**
 * Hook for simple text search without replace functionality
 */
export function useSearch(options: Omit<UseSearchReplaceOptions, 'onReplace'> = {}) {
  const searchReplace = useSearchReplace(options);
  
  return {
    searchTerm: searchReplace.searchTerm,
    searchOptions: searchReplace.searchOptions,
    isSearching: searchReplace.isSearching,
    matches: searchReplace.matches,
    currentMatchIndex: searchReplace.currentMatchIndex,
    totalMatches: searchReplace.totalMatches,
    setSearchTerm: searchReplace.setSearchTerm,
    setSearchOptions: searchReplace.setSearchOptions,
    search: searchReplace.search,
    findNext: searchReplace.findNext,
    findPrevious: searchReplace.findPrevious,
    clearSearch: searchReplace.clearSearch,
    goToMatch: searchReplace.goToMatch,
    hasMatches: searchReplace.hasMatches,
    canFindNext: searchReplace.canFindNext,
    canFindPrevious: searchReplace.canFindPrevious,
  };
}