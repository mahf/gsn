'use client';

import React, { forwardRef, useState } from 'react';
import { Editor, type EditorProps, type EditorRef } from '../components/editor';
import { DocumentToolbar } from './document-toolbar';
import { DocumentSidebar } from './document-sidebar';
import { DocumentOutline } from './document-outline';
import { createDocumentPlugins } from './document-plugins';

export interface DocumentEditorProps extends Omit<EditorProps, 'plugins' | 'toolbar'> {
  /** Custom plugins to add to the document editor */
  additionalPlugins?: any[];
  /** Whether to show the document toolbar */
  showToolbar?: boolean;
  /** Whether to show the sidebar */
  showSidebar?: boolean;
  /** Whether to show the outline */
  showOutline?: boolean;
  /** Custom toolbar component */
  customToolbar?: React.ReactNode;
  /** Custom sidebar component */
  customSidebar?: React.ReactNode;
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
}

/**
 * Document Editor - 文档编辑器
 * 专为长文档编辑设计的全功能编辑器
 */
export const DocumentEditor = forwardRef<EditorRef, DocumentEditorProps>((
  {
    additionalPlugins = [],
    showToolbar = true,
    showSidebar = true,
    showOutline = true,
    customToolbar,
    customSidebar,
    title,
    metadata,
    enableCollaboration = false,
    enableComments = false,
    enableSuggestions = false,
    ...props
  },
  ref
) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'outline' | 'comments' | 'suggestions'>('outline');

  const plugins = React.useMemo(
    () => [
      ...createDocumentPlugins({
        enableCollaboration,
        enableComments,
        enableSuggestions,
      }),
      ...additionalPlugins,
    ],
    [additionalPlugins, enableCollaboration, enableComments, enableSuggestions]
  );

  const toolbar = React.useMemo(() => {
    if (!showToolbar) return null;
    return customToolbar || (
      <DocumentToolbar
        title={title}
        metadata={metadata}
        enableCollaboration={enableCollaboration}
        enableComments={enableComments}
        enableSuggestions={enableSuggestions}
        onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
        sidebarCollapsed={sidebarCollapsed}
      />
    );
  }, [
    showToolbar,
    customToolbar,
    title,
    metadata,
    enableCollaboration,
    enableComments,
    enableSuggestions,
    sidebarCollapsed,
  ]);

  const sidebar = React.useMemo(() => {
    if (!showSidebar || sidebarCollapsed) return null;
    return customSidebar || (
      <DocumentSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        enableComments={enableComments}
        enableSuggestions={enableSuggestions}
      >
        {activeTab === 'outline' && showOutline && <DocumentOutline />}
        {activeTab === 'comments' && enableComments && (
          <div className="comments-panel">
            <h3>评论</h3>
            <p>评论功能开发中...</p>
          </div>
        )}
        {activeTab === 'suggestions' && enableSuggestions && (
          <div className="suggestions-panel">
            <h3>建议</h3>
            <p>建议功能开发中...</p>
          </div>
        )}
      </DocumentSidebar>
    );
  }, [
    showSidebar,
    sidebarCollapsed,
    customSidebar,
    activeTab,
    enableComments,
    enableSuggestions,
    showOutline,
  ]);

  return (
    <div className="document-editor-container">
      {/* 文档头部 */}
      {title && (
        <div className="document-header">
          <h1 className="document-title">{title}</h1>
          {metadata && (
            <div className="document-metadata">
              {metadata.author && (
                <span className="author">作者: {metadata.author}</span>
              )}
              {metadata.updatedAt && (
                <span className="updated">
                  更新于: {metadata.updatedAt.toLocaleDateString()}
                </span>
              )}
              {metadata.version && (
                <span className="version">版本: {metadata.version}</span>
              )}
            </div>
          )}
        </div>
      )}

      {/* 主编辑区域 */}
      <div className="document-editor-main">
        <div className="document-editor-content">
          <Editor
            {...props}
            ref={ref}
            plugins={plugins}
            toolbar={toolbar}
            variant="full"
            showToolbar={showToolbar}
            showFloatingToolbar={true}
            placeholder={props.placeholder || '开始编写你的文档...'}
            className={`document-editor ${props.className || ''}`}
          />
        </div>
        
        {/* 侧边栏 */}
        {sidebar}
      </div>
    </div>
  );
});

DocumentEditor.displayName = 'DocumentEditor';

export default DocumentEditor;