'use client';

import React from 'react';
import {
  Toolbar,
  ToolbarGroup,
  ToolbarButton,
  ToolbarSeparator,
  TextFormattingGroup,
  BlockFormattingGroup,
  ListFormattingGroup,
  HistoryGroup,
  type ToolbarProps,
} from '../toolbar';
import { useFormatting } from '../../hooks/use-formatting';

export interface DocumentToolbarProps extends Omit<ToolbarProps, 'children'> {
  /** Document title */
  title?: string;
  /** Document metadata */
  metadata?: {
    author?: string;
    createdAt?: Date;
    updatedAt?: Date;
    tags?: string[];
    version?: string;
  };
  /** Whether to enable collaboration features */
  enableCollaboration?: boolean;
  /** Whether to enable comments */
  enableComments?: boolean;
  /** Whether to enable suggestions */
  enableSuggestions?: boolean;
  /** Callback for toggling sidebar */
  onToggleSidebar?: () => void;
  /** Whether sidebar is collapsed */
  sidebarCollapsed?: boolean;
}

/**
 * Document Toolbar - 文档编辑器工具栏
 * 提供文档编辑的完整工具栏功能
 */
export const DocumentToolbar: React.FC<DocumentToolbarProps> = ({
  title,
  metadata,
  enableCollaboration = false,
  enableComments = false,
  enableSuggestions = false,
  onToggleSidebar,
  sidebarCollapsed = false,
  ...props
}) => {
  const { insertTable, insertImage, insertLink } = useFormatting();

  return (
    <div className="document-toolbar-container">
      {/* 主工具栏 */}
      <Toolbar {...props}>
        {/* 历史操作组 */}
        <ToolbarGroup>
          <HistoryGroup />
        </ToolbarGroup>
        <ToolbarSeparator />

        {/* 文本格式化组 */}
        <ToolbarGroup>
          <TextFormattingGroup />
        </ToolbarGroup>
        <ToolbarSeparator />

        {/* 块格式化组 */}
        <ToolbarGroup>
          <BlockFormattingGroup />
        </ToolbarGroup>
        <ToolbarSeparator />

        {/* 列表格式化组 */}
        <ToolbarGroup>
          <ListFormattingGroup />
        </ToolbarGroup>
        <ToolbarSeparator />

        {/* 插入功能组 */}
        <ToolbarGroup>
          <ToolbarButton
            onClick={insertTable}
            tooltip="插入表格"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 3h18v18H3V3zm2 2v4h4V5H5zm6 0v4h4V5h-4zm6 0v4h4V5h-4zM5 11v4h4v-4H5zm6 0v4h4v-4h-4zm6 0v4h4v-4h-4zM5 17v2h4v-2H5zm6 0v2h4v-2h-4zm6 0v2h4v-2h-4z"/>
            </svg>
          </ToolbarButton>
          
          <ToolbarButton
            onClick={insertImage}
            tooltip="插入图片"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
            </svg>
          </ToolbarButton>
          
          <ToolbarButton
            onClick={insertLink}
            tooltip="插入链接"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/>
            </svg>
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator />

        {/* 协作功能组 */}
        {(enableCollaboration || enableComments || enableSuggestions) && (
          <>
            <ToolbarGroup>
              {enableComments && (
                <ToolbarButton
                  onClick={() => {
                    console.log('Toggle comments');
                  }}
                  tooltip="评论"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21.99 4c0-1.1-.89-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18zM18 14H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
                  </svg>
                </ToolbarButton>
              )}
              
              {enableSuggestions && (
                <ToolbarButton
                  onClick={() => {
                    console.log('Toggle suggestions');
                  }}
                  tooltip="建议"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                </ToolbarButton>
              )}
              
              {enableCollaboration && (
                <ToolbarButton
                  onClick={() => {
                    console.log('Share document');
                  }}
                  tooltip="分享"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/>
                  </svg>
                </ToolbarButton>
              )}
            </ToolbarGroup>
            <ToolbarSeparator />
          </>
        )}

        {/* 视图控制组 */}
        <ToolbarGroup>
          <ToolbarButton
            onClick={onToggleSidebar}
            isActive={!sidebarCollapsed}
            tooltip={sidebarCollapsed ? '显示侧边栏' : '隐藏侧边栏'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 9h14V7H3v2zm0 4h14v-2H3v2zm0 4h14v-2H3v2zm16 0h2v-2h-2v2zm0-10v2h2V7h-2zm0 6h2v-2h-2v2z"/>
            </svg>
          </ToolbarButton>
          
          <ToolbarButton
            onClick={() => {
              console.log('Toggle fullscreen');
            }}
            tooltip="全屏模式"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
            </svg>
          </ToolbarButton>
        </ToolbarGroup>
      </Toolbar>

      {/* 文档信息栏 */}
      {(title || metadata) && (
        <div className="document-info-bar">
          {title && <span className="document-title">{title}</span>}
          {metadata && (
            <div className="document-meta">
              {metadata.author && (
                <span className="meta-item">作者: {metadata.author}</span>
              )}
              {metadata.updatedAt && (
                <span className="meta-item">
                  更新: {metadata.updatedAt.toLocaleDateString()}
                </span>
              )}
              {metadata.version && (
                <span className="meta-item">v{metadata.version}</span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DocumentToolbar;