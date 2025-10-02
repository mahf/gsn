'use client';

import React, { forwardRef, useState, useImperativeHandle, useRef } from 'react';
import { Plate, PlateContent, PlateEditor as PlateEditorType } from 'platejs/react';
import { MarkdownToolbar } from './markdown-toolbar';
import { MarkdownPreview } from './markdown-preview';
import { MarkdownSplitView } from './markdown-split-view';
import { useCreateEditor } from '../../hooks/use-create-editor';
import { cn } from '../../utils/cn';

export type MarkdownViewMode = 'edit' | 'preview' | 'split';

export interface MarkdownEditorProps {
  id?: string;
  value?: any[];
  onChange?: (value: any[]) => void;
  readOnly?: boolean;
  placeholder?: string;
  className?: string;
  variant?: 'default' | 'minimal' | 'full';
  autoFocus?: boolean;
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

export interface MarkdownEditorRef {
  editor: PlateEditorType | null
  focus: () => void
  blur: () => void
  getValue: () => any[]
  setValue: (value: any[]) => void
}

/**
 * Markdown Editor - Markdown Editor
 * Specially designed editor for Markdown writing with real-time preview and syntax highlighting
 */
export const MarkdownEditor = forwardRef<MarkdownEditorRef, MarkdownEditorProps>((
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
  const editorRef = useRef<PlateEditorType>(null);
  const [currentViewMode, setCurrentViewMode] = useState<MarkdownViewMode>(viewMode);
  const [markdownContent, setMarkdownContent] = useState('');

  const editor = useCreateEditor({
    readOnly: false,
    plugins: additionalPlugins,
  });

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

  const handleContentChange = (content: any[]) => {
    // Convert Plate content to markdown string for preview
    const markdownText = content.map(node => {
      if (node.type === 'paragraph') {
        return node.children?.map((child: any) => child.text || '').join('') || '';
      }
      return '';
    }).join('\n\n');
    
    setMarkdownContent(markdownText);
    onChange?.(content);
  };

  useImperativeHandle(ref, () => ({
    editor: editorRef.current,
    focus: () => editorRef.current?.focus(),
    blur: () => editorRef.current?.blur(),
    getValue: () => editorRef.current?.children || [],
    setValue: (newValue: any[]) => {
      if (editorRef.current) {
        editorRef.current.children = newValue;
      }
    },
  }));

  const variants = {
    default: 'border border-input rounded-lg',
    minimal: 'border-transparent',
    full: 'border border-input rounded-lg shadow-lg',
  }

  // Edit mode
  if (currentViewMode === 'edit') {
    return (
      <div className={cn('markdown-editor-container w-full', className)}>
        {showToolbar && toolbar}
        <Plate
          id={props.id}
          editor={editor}
          initialValue={value || [{ type: 'paragraph', children: [{ text: '' }] }]}
          onChange={({ children }) => handleContentChange(children)}
          readOnly={readOnly}
          editorRef={editorRef}
        >
          <PlateContent
            className={cn(
              'min-h-[400px] p-4 focus:outline-none',
              variants[variant || 'default'],
              readOnly && 'cursor-not-allowed opacity-50'
            )}
            placeholder={placeholder || 'Start writing Markdown...'}
            disableDefaultStyles
            autoFocus={autoFocus}
          />
        </Plate>
      </div>
    );
  }

  // Preview mode
  if (currentViewMode === 'preview') {
    return (
      <div className={cn('markdown-editor-container w-full', className)}>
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

  // Split view mode
  return (
    <div className={cn('markdown-editor-container w-full', className)}>
      {toolbar}
      <MarkdownSplitView
        editorProps={{
          id: props.id,
          value,
          onChange,
          readOnly,
          placeholder: placeholder || 'Start writing Markdown...',
          className: `markdown-editor ${className || ''}`,
          variant,
          autoFocus,
          additionalPlugins,
          showToolbar: false,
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