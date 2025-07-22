'use client';

import React, { useState, useEffect } from 'react';
import { useEditorRef } from '@udecode/plate-common';

export interface OutlineItem {
  id: string;
  level: number;
  text: string;
  type: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  children?: OutlineItem[];
}

export interface DocumentOutlineProps {
  /** Custom className */
  className?: string;
  /** Click handler for outline items */
  onItemClick?: (item: OutlineItem) => void;
  /** Whether to show line numbers */
  showLineNumbers?: boolean;
}

/**
 * Document Outline - 文档大纲
 * 显示文档的标题结构，支持快速导航
 */
export const DocumentOutline: React.FC<DocumentOutlineProps> = ({
  className = '',
  onItemClick,
  showLineNumbers = false,
}) => {
  const editor = useEditorRef();
  const [outline, setOutline] = useState<OutlineItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  // 提取文档大纲
  const extractOutline = React.useCallback(() => {
    if (!editor) return [];

    const items: OutlineItem[] = [];
    const nodes = editor.children || [];

    nodes.forEach((node: any, index: number) => {
      if (node.type && ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(node.type)) {
        const text = node.children
          ?.map((child: any) => child.text || '')
          .join('')
          .trim();
        
        if (text) {
          items.push({
            id: node.id || `heading-${index}`,
            level: parseInt(node.type.slice(1)),
            text,
            type: node.type as OutlineItem['type'],
          });
        }
      }
    });

    return items;
  }, [editor]);

  // 构建层级结构
  const buildHierarchy = (items: OutlineItem[]): OutlineItem[] => {
    const result: OutlineItem[] = [];
    const stack: OutlineItem[] = [];

    items.forEach((item) => {
      // 找到合适的父级
      while (stack.length > 0 && stack[stack.length - 1].level >= item.level) {
        stack.pop();
      }

      if (stack.length === 0) {
        result.push(item);
      } else {
        const parent = stack[stack.length - 1];
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(item);
      }

      stack.push(item);
    });

    return result;
  };

  // 更新大纲
  useEffect(() => {
    const updateOutline = () => {
      const items = extractOutline();
      const hierarchy = buildHierarchy(items);
      setOutline(hierarchy);
    };

    updateOutline();

    // 监听编辑器变化
    if (editor) {
      const unsubscribe = editor.onChange(() => {
        updateOutline();
      });
      return unsubscribe;
    }
  }, [editor, extractOutline]);

  // 滚动到指定标题
  const scrollToHeading = (item: OutlineItem) => {
    if (!editor) return;

    try {
      const element = document.querySelector(`[data-slate-node="element"][data-slate-value="${item.id}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveId(item.id);
      }
    } catch (error) {
      console.warn('Failed to scroll to heading:', error);
    }

    onItemClick?.(item);
  };

  // 渲染大纲项
  const renderOutlineItem = (item: OutlineItem, depth = 0) => {
    const isActive = activeId === item.id;
    const levelClass = `outline-level-${item.level}`;
    const depthClass = `outline-depth-${depth}`;

    return (
      <div key={item.id} className={`outline-item ${levelClass} ${depthClass}`}>
        <button
          className={`outline-button ${isActive ? 'active' : ''}`}
          onClick={() => scrollToHeading(item)}
          title={item.text}
        >
          <span className="outline-icon">
            {item.type === 'h1' && '●'}
            {item.type === 'h2' && '○'}
            {item.type === 'h3' && '▪'}
            {item.type === 'h4' && '▫'}
            {item.type === 'h5' && '‣'}
            {item.type === 'h6' && '·'}
          </span>
          <span className="outline-text">{item.text}</span>
          {showLineNumbers && (
            <span className="outline-line">#{item.level}</span>
          )}
        </button>
        
        {item.children && item.children.length > 0 && (
          <div className="outline-children">
            {item.children.map((child) => renderOutlineItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  if (outline.length === 0) {
    return (
      <div className={`document-outline empty ${className}`}>
        <div className="outline-empty">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 9h14V7H3v2zm0 4h14v-2H3v2zm0 4h14v-2H3v2zm16 0h2v-2h-2v2zm0-10v2h2V7h-2zm0 6h2v-2h-2v2z"/>
          </svg>
          <p>暂无标题</p>
          <small>添加标题以生成大纲</small>
        </div>
      </div>
    );
  }

  return (
    <div className={`document-outline ${className}`}>
      <div className="outline-header">
        <h3>文档大纲</h3>
        <span className="outline-count">{outline.length} 个标题</span>
      </div>
      
      <div className="outline-list">
        {outline.map((item) => renderOutlineItem(item))}
      </div>
    </div>
  );
};

export default DocumentOutline;