'use client';

import React from 'react';
import {
  Toolbar,
  ToolbarGroup,
  ToolbarButton,
  ToolbarSeparator,
  HistoryGroup,
  type ToolbarProps,
} from '../toolbar';
import { useFormatting } from '../../hooks/use-formatting';
import type { MarkdownViewMode } from './markdown-editor';

export interface MarkdownToolbarProps extends Omit<ToolbarProps, 'children'> {
  /** Current view mode */
  viewMode?: MarkdownViewMode;
  /** View mode change callback */
  onViewModeChange?: (mode: MarkdownViewMode) => void;
  /** Whether to enable live preview */
  enableLivePreview?: boolean;
  /** Whether to enable math support */
  enableMath?: boolean;
  /** Whether to enable mermaid diagrams */
  enableMermaid?: boolean;
}

/**
 * Markdown Toolbar - Markdown编辑器工具栏
 * 提供Markdown特有的格式化工具和视图切换
 */
export const MarkdownToolbar: React.FC<MarkdownToolbarProps> = ({
  viewMode = 'edit',
  onViewModeChange,
  enableLivePreview = true,
  enableMath = true,
  enableMermaid = false,
  ...props
}) => {
  const { insertText, insertBlock } = useFormatting();

  // Markdown格式化函数
  const insertMarkdown = {
    heading1: () => insertText('# '),
    heading2: () => insertText('## '),
    heading3: () => insertText('### '),
    bold: () => insertText('**', '**'),
    italic: () => insertText('*', '*'),
    code: () => insertText('`', '`'),
    codeBlock: () => insertBlock('```\n', '\n```'),
    link: () => insertText('[', '](url)'),
    image: () => insertText('![', '](url)'),
    quote: () => insertText('> '),
    unorderedList: () => insertText('- '),
    orderedList: () => insertText('1. '),
    table: () => insertBlock('| 列1 | 列2 | 列3 |\n|-----|-----|-----|\n| 内容 | 内容 | 内容 |'),
    horizontalRule: () => insertBlock('---'),
    strikethrough: () => insertText('~~', '~~'),
    math: () => insertText('$$', '$$'),
    inlineMath: () => insertText('$', '$'),
  };

  return (
    <Toolbar {...props}>
      {/* 历史操作组 */}
      <ToolbarGroup>
        <HistoryGroup />
      </ToolbarGroup>
      <ToolbarSeparator />

      {/* 标题组 */}
      <ToolbarGroup>
        <ToolbarButton
          onClick={insertMarkdown.heading1}
          tooltip="一级标题 (# )"
          size="sm"
        >
          H1
        </ToolbarButton>
        
        <ToolbarButton
          onClick={insertMarkdown.heading2}
          tooltip="二级标题 (## )"
          size="sm"
        >
          H2
        </ToolbarButton>
        
        <ToolbarButton
          onClick={insertMarkdown.heading3}
          tooltip="三级标题 (### )"
          size="sm"
        >
          H3
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />

      {/* 文本格式化组 */}
      <ToolbarGroup>
        <ToolbarButton
          onClick={insertMarkdown.bold}
          tooltip="粗体 (**text**)"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z"/>
          </svg>
        </ToolbarButton>
        
        <ToolbarButton
          onClick={insertMarkdown.italic}
          tooltip="斜体 (*text*)"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z"/>
          </svg>
        </ToolbarButton>
        
        <ToolbarButton
          onClick={insertMarkdown.strikethrough}
          tooltip="删除线 (~~text~~)"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6.85 7.08C6.85 4.37 9.45 3 12.24 3c1.64 0 3 .49 3.9 1.28.77.65 1.46 1.73 1.46 3.24h-2.17c0-.53-.29-.79-.38-.9-.2-.24-.72-.62-1.81-.62-1.48 0-2.49.67-2.49 1.79 0 .7.26 1.16.65 1.49.25.21.54.39.9.53H7.85c-.61-.26-1-.99-1-1.81zM21 12v-2H3v2h9.62c1.15.45 1.96.75 1.96 1.97 0 1-.81 1.67-2.28 1.67-1.54 0-2.93-.54-2.93-2.51H7.4c0 .55.08 1.13.24 1.58.81 2.29 3.29 3.3 5.67 3.3 2.27 0 5.3-.89 5.3-4.05 0-.3-.01-1.16-.48-1.94H21V12z"/>
          </svg>
        </ToolbarButton>
        
        <ToolbarButton
          onClick={insertMarkdown.code}
          tooltip="行内代码 (`code`)"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0L19.2 12l-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/>
          </svg>
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />

      {/* 列表和引用组 */}
      <ToolbarGroup>
        <ToolbarButton
          onClick={insertMarkdown.unorderedList}
          tooltip="无序列表 (- item)"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z"/>
          </svg>
        </ToolbarButton>
        
        <ToolbarButton
          onClick={insertMarkdown.orderedList}
          tooltip="有序列表 (1. item)"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 10.9V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z"/>
          </svg>
        </ToolbarButton>
        
        <ToolbarButton
          onClick={insertMarkdown.quote}
          tooltip="引用 (> text)"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z"/>
          </svg>
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />

      {/* 插入功能组 */}
      <ToolbarGroup>
        <ToolbarButton
          onClick={insertMarkdown.link}
          tooltip="链接 ([text](url))"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/>
          </svg>
        </ToolbarButton>
        
        <ToolbarButton
          onClick={insertMarkdown.image}
          tooltip="图片 (![alt](url))"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
          </svg>
        </ToolbarButton>
        
        <ToolbarButton
          onClick={insertMarkdown.table}
          tooltip="表格"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 3h18v18H3V3zm2 2v4h4V5H5zm6 0v4h4V5h-4zm6 0v4h4V5h-4zM5 11v4h4v-4H5zm6 0v4h4v-4h-4zm6 0v4h4v-4h-4zM5 17v2h4v-2H5zm6 0v2h4v-2h-4zm6 0v2h4v-2h-4z"/>
          </svg>
        </ToolbarButton>
        
        <ToolbarButton
          onClick={insertMarkdown.codeBlock}
          tooltip="代码块 (```)"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 3v2H6v2H4v2H2v2h2v2h2v2h2v2h2v-2h2v-2h2v-2h2v-2h-2V9h-2V7h-2V5h-2V3H8zm2 4h4v2h-4V7zm0 4h4v2h-4v-2z"/>
          </svg>
        </ToolbarButton>
        
        <ToolbarButton
          onClick={insertMarkdown.horizontalRule}
          tooltip="分割线 (---)"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 13H5v-2h14v2z"/>
          </svg>
        </ToolbarButton>
      </ToolbarGroup>
      
      {/* 数学公式组 */}
      {enableMath && (
        <>
          <ToolbarSeparator />
          <ToolbarGroup>
            <ToolbarButton
              onClick={insertMarkdown.inlineMath}
              tooltip="行内公式 ($formula$)"
              size="sm"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7l1.4-1.4 3.6 3.6C8.75 7.45 10.54 7 12.5 7s3.75.45 5.5 1.2L21.6 5.6 23 7l-3.6 3.6C17.55 8.99 15.15 8 12.5 8zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
              </svg>
            </ToolbarButton>
            
            <ToolbarButton
              onClick={insertMarkdown.math}
              tooltip="块级公式 ($$formula$$)"
              size="sm"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </ToolbarButton>
          </ToolbarGroup>
        </>
      )}
      
      <ToolbarSeparator />

      {/* 视图切换组 */}
      <ToolbarGroup>
        <ToolbarButton
          onClick={() => onViewModeChange?.('edit')}
          isActive={viewMode === 'edit'}
          tooltip="编辑模式"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
          </svg>
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => onViewModeChange?.('split')}
          isActive={viewMode === 'split'}
          tooltip="分屏模式"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18 4v16H6V4h12m0-2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 2v16h1V4h-1z"/>
          </svg>
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => onViewModeChange?.('preview')}
          isActive={viewMode === 'preview'}
          tooltip="预览模式"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
          </svg>
        </ToolbarButton>
      </ToolbarGroup>
    </Toolbar>
  );
};

export default MarkdownToolbar;