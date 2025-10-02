'use client';

import React, { forwardRef, useState, useImperativeHandle, useRef } from 'react';
import { Plate, PlateContent, PlateEditor as PlateEditorType } from 'platejs/react';
import { DocumentToolbar } from './document-toolbar';
import { DocumentSidebar } from './document-sidebar';
import { DocumentOutline } from './document-outline';
import { useCreateEditor } from '../../hooks/use-create-editor';
import { cn } from '../../utils/cn';

export interface DocumentEditorProps {
  id?: string
  value?: any[]
  onChange?: (value: any[]) => void
  readOnly?: boolean
  placeholder?: string
  className?: string
  variant?: 'default' | 'minimal' | 'full'
  autoFocus?: boolean
  /** Document title */
  title?: string
  /** Document metadata */
  metadata?: {
    author?: string
    createdAt?: Date
    updatedAt?: Date
    tags?: string[]
    version?: string
  }
  /** UI configuration */
  showToolbar?: boolean
  showSidebar?: boolean
  showOutline?: boolean
  showFloatingToolbar?: boolean
  /** Feature configuration */
  enableCollaboration?: boolean
  enableComments?: boolean
  enableSuggestions?: boolean
  enableAI?: boolean
  additionalPlugins?: any[]
}

export interface DocumentEditorRef {
  editor: PlateEditorType | null
  focus: () => void
  blur: () => void
  getValue: () => any[]
  setValue: (value: any[]) => void
}

/**
 * Document Editor - Document Editor
 * Full-featured editor designed for long document editing
 */
export const DocumentEditor = forwardRef<DocumentEditorRef, DocumentEditorProps>(
  (
    {
      id,
      value,
      onChange,
      readOnly = false,
      placeholder = 'Start writing your document...',
      className,
      variant = 'default',
      autoFocus = false,
      title,
      metadata,
      showToolbar = true,
      showSidebar = true,
      showOutline = true,
      showFloatingToolbar = true,
      enableCollaboration = false,
      enableComments = false,
      enableSuggestions = false,
      enableAI = false,
      additionalPlugins = [],
    },
    ref
  ) => {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
    const [activeTab, setActiveTab] = useState<'outline' | 'comments' | 'suggestions'>('outline')
    const editorRef = useRef<PlateEditorType>(null)

    const editor = useCreateEditor({
      readOnly,
      plugins: additionalPlugins,
    })

    useImperativeHandle(ref, () => ({
      editor: editorRef.current,
      focus: () => editorRef.current?.focus(),
      blur: () => editorRef.current?.blur(),
      getValue: () => editorRef.current?.children || [],
      setValue: (newValue: any[]) => {
        if (editorRef.current) {
          editorRef.current.children = newValue
        }
      },
    }))

    const variants = {
      default: 'border border-input rounded-lg',
      minimal: 'border-transparent',
      full: 'border border-input rounded-lg shadow-lg',
    }

    const renderToolbar = () => {
      if (!showToolbar) return null
      
      return (
        <div className="document-toolbar-wrapper border-b border-border">
          <DocumentToolbar
            title={title}
            metadata={metadata}
            enableCollaboration={enableCollaboration}
            enableComments={enableComments}
            enableSuggestions={enableSuggestions}
            enableAI={enableAI}
            onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
            sidebarCollapsed={sidebarCollapsed}
          />
        </div>
      )
    }

    const renderSidebar = () => {
      if (!showSidebar || sidebarCollapsed) return null
      
      return (
        <div className="document-sidebar-wrapper w-64 border-l border-border bg-muted/30">
          <DocumentSidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            enableComments={enableComments}
            enableSuggestions={enableSuggestions}
          >
            {activeTab === 'outline' && showOutline && <DocumentOutline />}
            {activeTab === 'comments' && enableComments && (
              <div className="comments-panel p-4">
                <h3 className="text-sm font-semibold mb-4">Comments</h3>
                <p className="text-sm text-muted-foreground">Comments feature under development...</p>
              </div>
            )}
            {activeTab === 'suggestions' && enableSuggestions && (
              <div className="suggestions-panel p-4">
                <h3 className="text-sm font-semibold mb-4">Suggestions</h3>
                <p className="text-sm text-muted-foreground">Suggestions feature under development...</p>
              </div>
            )}
          </DocumentSidebar>
        </div>
      )
    }

    return (
      <div className={cn('document-editor-container w-full', className)}>
        {/* Document Header */}
        {title && (
          <div className="document-header px-4 py-6 border-b border-border">
            <h1 className="document-title text-3xl font-bold mb-2">{title}</h1>
            {metadata && (
              <div className="document-metadata text-sm text-muted-foreground space-x-4">
                {metadata.author && (
                  <span className="author">Author: {metadata.author}</span>
                )}
                {metadata.updatedAt && (
                  <span className="updated">
                    Updated: {metadata.updatedAt.toLocaleDateString()}
                  </span>
                )}
                {metadata.version && (
                  <span className="version">Version: {metadata.version}</span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Main Editor Area */}
        <div className="document-editor-main flex">
          <div className="document-editor-content flex-1">
            {showToolbar && renderToolbar()}
            
            <Plate
              id={id}
              editor={editor}
              initialValue={value || [{ type: 'paragraph', children: [{ text: '' }] }]}
              onChange={({ children }) => onChange?.(children)}
              readOnly={readOnly}
              editorRef={editorRef}
            >
              <PlateContent
                className={cn(
                  'min-h-[500px] p-6 focus:outline-none',
                  variants[variant],
                  readOnly && 'cursor-not-allowed opacity-50',
                  !showToolbar && 'rounded-t-lg'
                )}
                placeholder={placeholder}
                disableDefaultStyles
                autoFocus={autoFocus}
              />
            </Plate>
          </div>
          
          {/* Sidebar */}
          {renderSidebar()}
        </div>
      </div>
    )
  }
)

DocumentEditor.displayName = 'DocumentEditor';

export default DocumentEditor;