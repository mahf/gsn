'use client';

import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Plate, PlateContent, PlateEditor as PlateEditorType } from 'platejs/react';
import { CommentToolbar } from './comment-toolbar';
import { useCreateEditor } from '../../hooks/use-create-editor';
import { cn } from '../../utils/cn';

export interface CommentEditorProps {
  id?: string
  value?: any[]
  onChange?: (value: any[]) => void
  readOnly?: boolean
  placeholder?: string
  className?: string
  variant?: 'default' | 'minimal' | 'full'
  autoFocus?: boolean
  /** Custom plugins to add to the comment editor */
  additionalPlugins?: any[];
  /** Whether to show the comment toolbar */
  showToolbar?: boolean;
  /** Custom toolbar component */
  customToolbar?: React.ReactNode;
  /** Maximum character count for comments */
  maxLength?: number;
  /** Whether to show character count */
  showCharacterCount?: boolean;
  /** Whether to enable mentions */
  enableMentions?: boolean;
  /** Whether to enable emoji picker */
  enableEmoji?: boolean;
}

export interface CommentEditorRef {
  editor: PlateEditorType | null
  focus: () => void
  blur: () => void
  getValue: () => any[]
  setValue: (value: any[]) => void
}

/**
 * Comment Editor - Comment Editor
 * Lightweight editor designed specifically for comment scenarios
 */
export const CommentEditor = forwardRef<CommentEditorRef, CommentEditorProps>(
  (
    {
      id,
      value,
      onChange,
      readOnly = false,
      placeholder = 'Write your comment...',
      className,
      variant = 'minimal',
      autoFocus = false,
      additionalPlugins = [],
      showToolbar = true,
      customToolbar,
      maxLength = 1000,
      showCharacterCount = true,
      enableMentions = true,
      enableEmoji = true,
    },
    ref
  ) => {
    const editorRef = useRef<PlateEditorType>(null)
    const [characterCount, setCharacterCount] = useState(0)

    const editor = useCreateEditor({
      readOnly,
      plugins: additionalPlugins,
    })

    const handleChange = (value: any[]) => {
      // Simple character count - can be enhanced with proper counting
      const text = JSON.stringify(value)
      setCharacterCount(text.length)
      onChange?.(value)
    }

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
      return customToolbar || (
        <CommentToolbar
          enableMentions={enableMentions}
          enableEmoji={enableEmoji}
          showCharacterCount={showCharacterCount}
          maxLength={maxLength}
        />
      )
    }

    return (
      <div className={cn('comment-editor-container w-full', className)}>
        
        <Plate
          id={id}
          editor={editor}
          initialValue={value || [{ type: 'paragraph', children: [{ text: '' }] }]}
          onChange={({ children }) => handleChange(children)}
          readOnly={readOnly}
          editorRef={editorRef}
        >
          <PlateContent
            className={cn(
              'min-h-[100px] p-3 focus:outline-none',
              variants[variant],
              readOnly && 'cursor-not-allowed opacity-50'
            )}
            placeholder={placeholder}
            disableDefaultStyles
            autoFocus={autoFocus}
          />
        </Plate>
        
        {showToolbar && (
          <div className="comment-editor-toolbar">
            {renderToolbar()}
          </div>
        )}
        
        {showCharacterCount && (
          <div className="comment-editor-footer flex justify-end">
            <div className="character-count text-xs text-muted-foreground">
              <span className="current">{characterCount}</span>
              <span className="separator">/</span>
              <span className="max">{maxLength}</span>
            </div>
          </div>
        )}
      </div>
    )
  }
)

CommentEditor.displayName = 'CommentEditor';

export default CommentEditor;