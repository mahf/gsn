import React, { useState, useRef, useEffect, useMemo } from 'react';
import { GraphSearchProps } from '../../types';
import { GraphNode, GraphRelation } from '../../types/core';

/**
 * 搜索结果项类型
 */
type SearchResultItem = {
  id: string;
  type: 'node' | 'relation';
  title: string;
  description?: string;
  dataSource?: string;
  matches: Array<{
    field: string;
    value: string;
    highlightedValue: string;
  }>;
};

/**
 * 图谱搜索组件
 */
export const GraphSearch: React.FC<GraphSearchProps> = ({
  nodes,
  relations,
  onResultSelect,
  onResultsChange,
  placeholder = "搜索节点和关系...",
  searchFields = ['title', 'description'],
  caseSensitive = false,
  maxResults = 50,
  showResultCount = true,
  showResultType = true,
  showDataSource = true,
  highlightMatches = true,
  position = 'top-right',
  size = 'medium',
  theme = 'light',
  className,
  style
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  
  const baseClass = 'graph-search';
  const classes = [
    baseClass,
    `${baseClass}--${position}`,
    `${baseClass}--${size}`,
    `${baseClass}--${theme}`,
    isOpen ? `${baseClass}--open` : '',
    className
  ].filter(Boolean).join(' ');

  // 高亮匹配文本
  const highlightText = (text: string, query: string): string => {
    if (!highlightMatches || !query.trim()) return text;
    
    const flags = caseSensitive ? 'g' : 'gi';
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, flags);
    
    return text.replace(regex, '<mark>$1</mark>');
  };

  // 搜索逻辑
  const searchResults = useMemo(() => {
    if (!query.trim()) {
      return [];
    }

    const searchQuery = caseSensitive ? query : query.toLowerCase();
    const results: SearchResultItem[] = [];

    // 搜索节点
    nodes.forEach(node => {
      const matches: SearchResultItem['matches'] = [];
      
      searchFields.forEach(field => {
        const value = node[field as keyof GraphNode] as string;
        if (typeof value === 'string') {
          const searchValue = caseSensitive ? value : value.toLowerCase();
          if (searchValue.includes(searchQuery)) {
            matches.push({
              field,
              value,
              highlightedValue: highlightText(value, query)
            });
          }
        }
      });

      if (matches.length > 0) {
        results.push({
          id: node.id,
          type: 'node',
          title: node.title,
          description: node.description,
          dataSource: node.dataSourceId,
          matches
        });
      }
    });

    // 搜索关系
    relations.forEach(relation => {
      const matches: SearchResultItem['matches'] = [];
      
      searchFields.forEach(field => {
        const value = relation[field as keyof GraphRelation] as string;
        if (typeof value === 'string') {
          const searchValue = caseSensitive ? value : value.toLowerCase();
          if (searchValue.includes(searchQuery)) {
            matches.push({
              field,
              value,
              highlightedValue: highlightText(value, query)
            });
          }
        }
      });

      if (matches.length > 0) {
        const sourceNode = nodes.find(n => n.id === relation.sourceId);
        const targetNode = nodes.find(n => n.id === relation.targetId);
        
        results.push({
          id: relation.id,
          type: 'relation',
          title: relation.title || `${sourceNode?.title || relation.sourceId} → ${targetNode?.title || relation.targetId}`,
          description: relation.description,
          matches
        });
      }
    });

    // 按匹配度排序并限制结果数量
    return results
      .sort((a, b) => b.matches.length - a.matches.length)
      .slice(0, maxResults);
  }, [query, nodes, relations, searchFields, caseSensitive, maxResults, highlightText]);

  // 更新结果
  useEffect(() => {
    setResults(searchResults);
    onResultsChange?.(searchResults);
  }, [searchResults, onResultsChange]);

  // 处理输入变化
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setQuery(value);
    setSelectedIndex(-1);
    setIsOpen(value.trim().length > 0);
  };

  // 处理键盘事件
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || results.length === 0) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setSelectedIndex(prev => 
          prev < results.length - 1 ? prev + 1 : 0
        );
        break;
        
      case 'ArrowUp':
        event.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : results.length - 1
        );
        break;
        
      case 'Enter':
        event.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < results.length) {
          handleResultSelect(results[selectedIndex]);
        }
        break;
        
      case 'Escape':
        event.preventDefault();
        setIsOpen(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  // 处理结果选择
  const handleResultSelect = (result: SearchResultItem) => {
    onResultSelect?.(result.id, result.type);
    setIsOpen(false);
    setSelectedIndex(-1);
    inputRef.current?.blur();
  };

  // 处理输入框焦点
  const handleInputFocus = () => {
    if (query.trim() && results.length > 0) {
      setIsOpen(true);
    }
  };

  // 处理输入框失焦
  const handleInputBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    // 延迟关闭，允许点击结果项
    setTimeout(() => {
      if (!resultsRef.current?.contains(document.activeElement)) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    }, 150);
  };

  // 清空搜索
  const handleClear = () => {
    setQuery('');
    setIsOpen(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  // 滚动到选中项
  useEffect(() => {
    if (selectedIndex >= 0 && resultsRef.current) {
      const selectedElement = resultsRef.current.children[selectedIndex] as HTMLElement;
      if (selectedElement) {
        selectedElement.scrollIntoView({
          block: 'nearest',
          behavior: 'smooth'
        });
      }
    }
  }, [selectedIndex]);

  return (
    <div className={classes} style={style}>
      {/* 搜索输入框 */}
      <div className={`${baseClass}__input-container`}>
        <div className={`${baseClass}__input-wrapper`}>
          <svg 
            className={`${baseClass}__search-icon`}
            width="16" 
            height="16" 
            viewBox="0 0 16 16" 
            fill="currentColor"
          >
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
          </svg>
          
          <input
            ref={inputRef}
            type="text"
            className={`${baseClass}__input`}
            placeholder={placeholder}
            value={query}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={handleInputFocus}
            onBlur={handleInputBlur}
            autoComplete="off"
            spellCheck={false}
          />
          
          {query && (
            <button
              className={`${baseClass}__clear-button`}
              onClick={handleClear}
              title="清空搜索"
              aria-label="清空搜索"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M6 4.586L9.293 1.293a1 1 0 1 1 1.414 1.414L7.414 6l3.293 3.293a1 1 0 0 1-1.414 1.414L6 7.414l-3.293 3.293a1 1 0 0 1-1.414-1.414L4.586 6 1.293 2.707a1 1 0 0 1 1.414-1.414L6 4.586z"/>
              </svg>
            </button>
          )}
        </div>
        
        {/* 结果计数 */}
        {showResultCount && query && (
          <div className={`${baseClass}__result-count`}>
            {results.length} 个结果
          </div>
        )}
      </div>

      {/* 搜索结果 */}
      {isOpen && (
        <div 
          ref={resultsRef}
          className={`${baseClass}__results`}
        >
          {results.length > 0 ? (
            results.map((result, index) => (
              <div
                key={`${result.type}-${result.id}`}
                className={`
                  ${baseClass}__result-item
                  ${index === selectedIndex ? `${baseClass}__result-item--selected` : ''}
                `}
                onClick={() => handleResultSelect(result)}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <div className={`${baseClass}__result-header`}>
                  {/* 类型图标 */}
                  {showResultType && (
                    <div className={`${baseClass}__result-type ${baseClass}__result-type--${result.type}`}>
                      {result.type === 'node' ? (
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                          <circle cx="6" cy="6" r="4"/>
                        </svg>
                      ) : (
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                          <path d="M1 6h8m0 0l-3-3m3 3l-3 3"/>
                        </svg>
                      )}
                    </div>
                  )}
                  
                  {/* 标题 */}
                  <div 
                    className={`${baseClass}__result-title`}
                    dangerouslySetInnerHTML={{ 
                      __html: highlightText(result.title, query) 
                    }}
                  />
                  
                  {/* 数据源 */}
                  {showDataSource && result.dataSource && (
                    <div className={`${baseClass}__result-datasource`}>
                      {result.dataSource}
                    </div>
                  )}
                </div>
                
                {/* 描述 */}
                {result.description && (
                  <div 
                    className={`${baseClass}__result-description`}
                    dangerouslySetInnerHTML={{ 
                      __html: highlightText(result.description, query) 
                    }}
                  />
                )}
                
                {/* 匹配字段 */}
                {result.matches.length > 0 && (
                  <div className={`${baseClass}__result-matches`}>
                    {result.matches.map((match, matchIndex) => (
                      <div key={matchIndex} className={`${baseClass}__result-match`}>
                        <span className={`${baseClass}__result-match-field`}>
                          {match.field}:
                        </span>
                        <span 
                          className={`${baseClass}__result-match-value`}
                          dangerouslySetInnerHTML={{ __html: match.highlightedValue }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className={`${baseClass}__no-results`}>
              未找到匹配的结果
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GraphSearch;