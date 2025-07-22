'use client';

import React, { forwardRef } from 'react';
import { Editor, type EditorProps, type EditorRef } from '../components/editor';
import { MarkdownToolbar } from './markdown-toolbar';
import { createMarkdownPlugins } from './markdown-plugins';

export interface MarkdownEditorProps extends Omit<EditorProps, 'plugins' | 'toolbar'> {
  /** Custom plugins to add to the markdown editor */
  additionalPlugins?: any[];
  /** Whether to show the markdown toolbar */
  showToolbar?: boolean;
  /** Custom toolbar component */
  customToolbar?: React.ReactNode;
  /** Whether to show preview mode */
  showPreview?: boolean;
  /** Whether to enable live preview */
  livePreview?: boolean;
}

/**
 * Markdown Editor - Markdown编辑器
 * 专为Markdown编写优化的编辑器
 */
export const MarkdownEditor = forwardRef<EditorRef, MarkdownEditorProps>((
  {
    additionalPlugins = [],
    showToolbar = true,
    customToolbar,
    showPreview = false,
    livePreview = false,
    ...props
  },
  ref
) => {
  const plugins = React.useMemo(
    () => [
      ...createMarkdownPlugins({
        enablePreview: showPreview,
        livePreview,
      }),
      ...additionalPlugins,
    ],
    [additionalPlugins, showPreview, livePreview]
  );

  const toolbar = React.useMemo(() => {
    if (!showToolbar) return null;
    return customToolbar || (
      <MarkdownToolbar
        showPreview={showPreview}
        livePreview={livePreview}
      />
    );
  }, [showToolbar, customToolbar, showPreview, livePreview]);

  return (
    <Editor
      {...props}
      ref={ref}
      plugins={plugins}
      toolbar={toolbar}
      variant="markdown"
      showToolbar={showToolbar}
      showFloatingToolbar={false}
      placeholder={props.placeholder || '# 开始编写 Markdown...'}
      className={`markdown-editor ${props.className || ''}`}
    />
  );
});

MarkdownEditor.displayName = 'MarkdownEditor';

export default MarkdownEditor;