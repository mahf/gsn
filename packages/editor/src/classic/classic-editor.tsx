'use client';

import React, { forwardRef } from 'react';
import { Editor, type EditorProps, type EditorRef } from '../components/editor';
import { ClassicToolbar } from './classic-toolbar';
import { createClassicPlugins } from './classic-plugins';

export interface ClassicEditorProps extends Omit<EditorProps, 'plugins' | 'toolbar'> {
  /** Custom plugins to add to the classic editor */
  additionalPlugins?: any[];
  /** Whether to show the classic toolbar */
  showToolbar?: boolean;
  /** Custom toolbar component */
  customToolbar?: React.ReactNode;
}

/**
 * Classic Editor - 经典富文本编辑器
 * 提供传统的富文本编辑体验，包含常用的格式化功能
 */
export const ClassicEditor = forwardRef<EditorRef, ClassicEditorProps>((
  {
    additionalPlugins = [],
    showToolbar = true,
    customToolbar,
    ...props
  },
  ref
) => {
  const plugins = React.useMemo(
    () => [...createClassicPlugins(), ...additionalPlugins],
    [additionalPlugins]
  );

  const toolbar = React.useMemo(() => {
    if (!showToolbar) return null;
    return customToolbar || <ClassicToolbar />;
  }, [showToolbar, customToolbar]);

  return (
    <Editor
      {...props}
      ref={ref}
      plugins={plugins}
      toolbar={toolbar}
      variant="default"
      showToolbar={showToolbar}
      showFloatingToolbar={false}
    />
  );
});

ClassicEditor.displayName = 'ClassicEditor';

export default ClassicEditor;