'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '../../utils/cn';
import { MarkdownPreview, type MarkdownPreviewProps } from './markdown-preview';

export interface MarkdownSplitViewProps {
  /** Editor content */
  children: React.ReactNode;
  /** Markdown content for preview */
  content: string;
  /** Custom CSS class */
  className?: string;
  /** Initial split ratio (0-1) */
  initialSplitRatio?: number;
  /** Whether the splitter is resizable */
  resizable?: boolean;
  /** Preview props */
  previewProps?: Omit<MarkdownPreviewProps, 'content'>;
  /** Sync scroll between editor and preview */
  syncScroll?: boolean;
}

/**
 * Markdown Split View - Markdown分屏视图组件
 * 提供编辑器和预览的并排显示
 */
export const MarkdownSplitView: React.FC<MarkdownSplitViewProps> = ({
  children,
  content,
  className,
  initialSplitRatio = 0.5,
  resizable = true,
  previewProps,
  syncScroll = true,
}) => {
  const [splitRatio, setSplitRatio] = useState(initialSplitRatio);
  const [isDragging, setIsDragging] = useState(false);
  const [editorScrollTop, setEditorScrollTop] = useState(0);
  const [previewScrollTop, setPreviewScrollTop] = useState(0);

  // 处理分割器拖拽
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!resizable) return;
    
    e.preventDefault();
    setIsDragging(true);

    const handleMouseMove = (e: MouseEvent) => {
      const container = (e.target as Element).closest('[data-split-container]');
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const newRatio = Math.max(0.2, Math.min(0.8, (e.clientX - rect.left) / rect.width));
      setSplitRatio(newRatio);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [resizable]);

  // 处理编辑器滚动同步
  const handleEditorScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    if (!syncScroll) return;
    
    const target = e.target as HTMLDivElement;
    const scrollRatio = target.scrollTop / (target.scrollHeight - target.clientHeight);
    setEditorScrollTop(target.scrollTop);
    
    // 同步预览区域滚动
    const previewElement = document.querySelector('[data-preview-container]') as HTMLDivElement;
    if (previewElement) {
      const newScrollTop = scrollRatio * (previewElement.scrollHeight - previewElement.clientHeight);
      previewElement.scrollTop = newScrollTop;
    }
  }, [syncScroll]);

  // 处理预览区域滚动同步
  const handlePreviewScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    if (!syncScroll) return;
    
    const target = e.target as HTMLDivElement;
    const scrollRatio = target.scrollTop / (target.scrollHeight - target.clientHeight);
    setPreviewScrollTop(target.scrollTop);
    
    // 同步编辑器滚动
    const editorElement = document.querySelector('[data-editor-container]') as HTMLDivElement;
    if (editorElement) {
      const newScrollTop = scrollRatio * (editorElement.scrollHeight - editorElement.clientHeight);
      editorElement.scrollTop = newScrollTop;
    }
  }, [syncScroll]);

  return (
    <div
      data-split-container
      className={cn(
        'flex h-full w-full relative',
        'border border-border rounded-lg overflow-hidden',
        className
      )}
    >
      {/* 编辑器区域 */}
      <div
        data-editor-container
        className="flex-shrink-0 overflow-auto"
        style={{ width: `${splitRatio * 100}%` }}
        onScroll={handleEditorScroll}
      >
        <div className="h-full">
          {children}
        </div>
      </div>

      {/* 分割器 */}
      {resizable && (
        <div
          className={cn(
            'w-1 bg-border cursor-col-resize flex-shrink-0',
            'hover:bg-primary/50 transition-colors',
            'relative group',
            isDragging && 'bg-primary'
          )}
          onMouseDown={handleMouseDown}
        >
          {/* 分割器指示器 */}
          <div className={cn(
            'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2',
            'w-1 h-8 bg-muted-foreground/30 rounded-full',
            'group-hover:bg-primary/70 transition-colors',
            isDragging && 'bg-primary'
          )} />
          
          {/* 拖拽提示 */}
          <div className={cn(
            'absolute top-2 left-1/2 transform -translate-x-1/2',
            'text-xs text-muted-foreground bg-background px-2 py-1 rounded shadow-sm',
            'opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none',
            'whitespace-nowrap'
          )}>
            拖拽调整大小
          </div>
        </div>
      )}

      {/* 预览区域 */}
      <div
        data-preview-container
        className="flex-1 overflow-auto bg-background"
        onScroll={handlePreviewScroll}
      >
        <div className="p-4 h-full">
          <MarkdownPreview
            content={content}
            {...previewProps}
            className={cn(
              'h-full',
              previewProps?.className
            )}
          />
        </div>
      </div>

      {/* 滚动同步指示器 */}
      {syncScroll && (
        <div className={cn(
          'absolute top-2 right-2 z-10',
          'flex items-center space-x-1',
          'text-xs text-muted-foreground bg-background/80 backdrop-blur-sm',
          'px-2 py-1 rounded shadow-sm border'
        )}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
          <span>同步滚动</span>
        </div>
      )}

      {/* 分割比例指示器 */}
      {resizable && isDragging && (
        <div className={cn(
          'absolute bottom-2 left-1/2 transform -translate-x-1/2 z-10',
          'text-xs text-muted-foreground bg-background/90 backdrop-blur-sm',
          'px-2 py-1 rounded shadow-sm border'
        )}>
          {Math.round(splitRatio * 100)}% / {Math.round((1 - splitRatio) * 100)}%
        </div>
      )}
    </div>
  );
};

export default MarkdownSplitView;