'use client';

import React, { forwardRef, useState } from 'react';
import { Editor, type EditorProps, type EditorRef } from '../editor';
import { MarkdownToolbar } from './markdown-toolbar';
import { MarkdownPreview } from './markdown-preview';
import { MarkdownSplitView } from './markdown-split-view';
import { createMarkdownPlugins } from './markdown-plugins';

export type MarkdownViewMode = 'edit' | 'preview' | 'split';

export interface MarkdownEditorProps extends Omit<EditorProps, 'plugins' | 'toolbar'> {
  /** Custom plugins to add to the markdown editor */
  additionalPlugins?: any[];
  /** Whether to show the markdown toolbar */
  showToolbar?: boolean;
  /** Custom toolbar component */
  customToolbar?: React.ReactNode;
  /** View mode */
  viewMode?: MarkdownViewMode;
  /** Whether to enable live preview */
  enableLivePreview?: boolean;
  /** Whether to enable syntax highlighting */
  enableSyntaxHighlighting?: boolean;
  /** Whether to enable table editing */
  enableTableEditing?: boolean;
  /** Whether to enable math support */
  enableMath?: boolean;
  /** Whether to enable mermaid diagrams */
  enableMermaid?: boolean;
  /** Custom markdown renderer */
  customRenderer?: (markdown: string) => string;
  /** Callback when view mode changes */
  onViewModeChange?: (mode: MarkdownViewMode) => void;
}

/**
 * Markdown Editor - Markdown编辑器
 * 专为Markdown编写设计的编辑器，支持实时预览和语法高亮
 */
export const MarkdownEditor = forwardRef<EditorRef, MarkdownEditorProps>((
  {
    additionalPlugins = [],
    showToolbar = true,
    customToolbar,
    viewMode = 'edit',
    enableLivePreview = true,
    enableSyntaxHighlighting = true,
    enableTableEditing = true,
    enableMath = true,
    enableMermaid = false,
    customRenderer,
    onViewModeChange,
    ...props
  },
  ref
) => {
  const [currentViewMode, setCurrentViewMode] = useState<MarkdownViewMode>(viewMode);
  const [markdownContent, setMarkdownContent] = useState('');

  const plugins = React.useMemo(
    () => [
      ...createMarkdownPlugins({
        enableSyntaxHighlighting,
        enableTableEditing,
        enableMath,
        enableMermaid,
      }),
      ...additionalPlugins,
    ],
    [additionalPlugins, enableSyntaxHighlighting, enableTableEditing, enableMath, enableMermaid]
  );

  const handleViewModeChange = (mode: MarkdownViewMode) => {
    setCurrentViewMode(mode);
    onViewModeChange?.(mode);
  };

  const toolbar = React.useMemo(() => {
    if (!showToolbar) return null;
    return customToolbar || (
      <MarkdownToolbar
        viewMode={currentViewMode}
        onViewModeChange={handleViewModeChange}
        enableLivePreview={enableLivePreview}
        enableMath={enableMath}
        enableMermaid={enableMermaid}
      />
    );
  }, [
    showToolbar,
    customToolbar,
    currentViewMode,
    enableLivePreview,
    enableMath,
    enableMermaid,
  ]);

  const handleContentChange = (content: string) => {
    setMarkdownContent(content);
    // 这里可以添加实时预览的逻辑
  };

  // 编辑模式
  if (currentViewMode === 'edit') {
    return (
      <div className="markdown-editor-container">
        <Editor
          {...props}
          ref={ref}
          plugins={plugins}
          toolbar={toolbar}
          variant="simple"
          showToolbar={showToolbar}
          showFloatingToolbar={false}
          placeholder={props.placeholder || '开始编写Markdown...'}
          className={`markdown-editor ${props.className || ''}`}
          onChange={(content) => {
            props.onChange?.(content);
            handleContentChange(content);
          }}
        />
      </div>
    );
  }

  // 预览模式
  if (currentViewMode === 'preview') {
    return (
      <div className="markdown-editor-container">
        {toolbar}
        <MarkdownPreview
          content={markdownContent}
          enableMath={enableMath}
          enableMermaid={enableMermaid}
          customRenderer={customRenderer}
        />
      </div>
    );
  }

  // 分屏模式
  return (
    <div className="markdown-editor-container">
      {toolbar}
      <MarkdownSplitView
        editorProps={{
          ...props,
          ref,
          plugins,
          showToolbar: false,
          showFloatingToolbar: false,
          placeholder: props.placeholder || '开始编写Markdown...',
          className: `markdown-editor ${props.className || ''}`,
          onChange: (content) => {
            props.onChange?.(content);
            handleContentChange(content);
          },
        }}
        previewProps={{
          content: markdownContent,
          enableMath,
          enableMermaid,
          customRenderer,
        }}
      />
    </div>
  );
});

MarkdownEditor.displayName = 'MarkdownEditor';

export default MarkdownEditor;