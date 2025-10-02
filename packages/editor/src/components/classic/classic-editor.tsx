'use client';

import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { Plate, PlateContent, PlateEditor as PlateEditorType } from 'platejs/react';
import { FixedToolbar } from '../../ui/fixed-toolbar';
import { FloatingToolbar } from '../../ui/floating-toolbar';
import { ClassicToolbar } from './classic-toolbar';
import { useCreateEditor } from '../../hooks/use-create-editor';
import { cn } from '../../utils/cn';

export interface ClassicEditorProps {
  id?: string
  value?: any[]
  onChange?: (value: any[]) => void
  readOnly?: boolean
  placeholder?: string
  className?: string
  variant?: 'default' | 'minimal' | 'full'
  autoFocus?: boolean
  toolbarPosition?: 'top' | 'floating' | 'none'
  additionalPlugins?: any[]
  showToolbar?: boolean
  showFloatingToolbar?: boolean
}

export interface ClassicEditorRef {
  editor: PlateEditorType | null
  focus: () => void
  blur: () => void
  getValue: () => any[]
  setValue: (value: any[]) => void
}

/**
 * Classic Editor - Classic rich text editor
 * Provides traditional rich text editing experience with common formatting features
 */
export const ClassicEditor = forwardRef<ClassicEditorRef, ClassicEditorProps>(
  (
    {
      id,
      value,
      onChange,
      readOnly = false,
      placeholder = 'Start typing...',
      className,
      variant = 'default',
      autoFocus = false,
      toolbarPosition = 'top',
      additionalPlugins = [],
      showToolbar = true,
      showFloatingToolbar = true,
    },
    ref
  ) => {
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
      
      switch (toolbarPosition) {
        case 'top':
          return (
            <FixedToolbar>
              <ClassicToolbar />
            </FixedToolbar>
          )
        case 'floating':
          return showFloatingToolbar && !readOnly ? (
            <FloatingToolbar>
              <ClassicToolbar />
            </FloatingToolbar>
          ) : null
        default:
          return null
      }
    }

    return (
      <div className={cn('w-full', className)}>
        {toolbarPosition === 'top' && renderToolbar()}
        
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
              'min-h-[300px] p-4 focus:outline-none',
              variants[variant],
              readOnly && 'cursor-not-allowed opacity-50',
              toolbarPosition === 'top' && 'rounded-t-none'
            )}
            placeholder={placeholder}
            disableDefaultStyles
            autoFocus={autoFocus}
          />
          
          {toolbarPosition === 'floating' && renderToolbar()}
        </Plate>
      </div>
    )
  }
)

ClassicEditor.displayName = 'ClassicEditor';

export default ClassicEditor;