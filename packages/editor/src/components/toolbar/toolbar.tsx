'use client';

import React from 'react';
import { usePlateEditorState } from '@platejs/react';
import { useFormatting } from '../../hooks/use-formatting';
import { useUndoRedo } from '../../hooks/use-undo-redo';
import { cn } from '../../lib/utils';

export interface ToolbarProps {
  className?: string;
  children?: React.ReactNode;
  variant?: 'default' | 'compact' | 'minimal';
  orientation?: 'horizontal' | 'vertical';
  showLabels?: boolean;
}

export interface ToolbarButtonProps {
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  tooltip?: string;
  className?: string;
  variant?: 'default' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  showLabel?: boolean;
}

export interface ToolbarGroupProps {
  children: React.ReactNode;
  className?: string;
  label?: string;
}

/**
 * Toolbar button component
 */
export function ToolbarButton({
  onClick,
  active = false,
  disabled = false,
  children,
  tooltip,
  className,
  variant = 'default',
  size = 'md',
  label,
  showLabel = false,
}: ToolbarButtonProps) {
  const sizeClasses = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
  };

  const variantClasses = {
    default: 'border border-gray-300 bg-white hover:bg-gray-50',
    ghost: 'border-transparent bg-transparent hover:bg-gray-100',
    outline: 'border border-gray-300 bg-transparent hover:bg-gray-50',
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        title={tooltip || label}
        className={cn(
          'flex items-center justify-center rounded transition-colors',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          sizeClasses[size],
          variantClasses[variant],
          active && 'bg-blue-100 border-blue-300 text-blue-700',
          className
        )}
      >
        {children}
      </button>
      {showLabel && label && (
        <span className="text-xs text-gray-600 text-center">{label}</span>
      )}
    </div>
  );
}

/**
 * Toolbar separator
 */
export function ToolbarSeparator({ 
  className,
  orientation = 'vertical'
}: { 
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}) {
  return (
    <div
      className={cn(
        'bg-gray-300',
        orientation === 'vertical' ? 'w-px h-6' : 'h-px w-6',
        className
      )}
    />
  );
}

/**
 * Toolbar group for organizing related buttons
 */
export function ToolbarGroup({ children, className, label }: ToolbarGroupProps) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      {label && (
        <span className="text-xs text-gray-500 font-medium mr-2">{label}</span>
      )}
      {children}
    </div>
  );
}

/**
 * Text formatting toolbar group
 */
export function TextFormattingGroup({ showLabels = false }: { showLabels?: boolean }) {
  const {
    toggleBold,
    toggleItalic,
    toggleUnderline,
    toggleStrikethrough,
    toggleCode,
    isBold,
    isItalic,
    isUnderline,
    isStrikethrough,
    isCode,
  } = useFormatting();

  return (
    <ToolbarGroup label={showLabels ? 'Format' : undefined}>
      <ToolbarButton
        onClick={toggleBold}
        active={isBold}
        tooltip="Bold (Ctrl+B)"
        label="Bold"
        showLabel={showLabels}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M5 3v14h5.5c2.5 0 4.5-2 4.5-4.5 0-1.5-.8-2.8-2-3.5 1.2-.7 2-2 2-3.5C15 3 13 1 10.5 1H5v2zm2 2h3.5c1.4 0 2.5 1.1 2.5 2.5S11.9 10 10.5 10H7V5zm0 7h4c1.7 0 3 1.3 3 3s-1.3 3-3 3H7v-6z"/>
        </svg>
      </ToolbarButton>
      
      <ToolbarButton
        onClick={toggleItalic}
        active={isItalic}
        tooltip="Italic (Ctrl+I)"
        label="Italic"
        showLabel={showLabels}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M8 1h8v2h-2.5l-3 12H13v2H5v-2h2.5l3-12H8V1z"/>
        </svg>
      </ToolbarButton>
      
      <ToolbarButton
        onClick={toggleUnderline}
        active={isUnderline}
        tooltip="Underline (Ctrl+U)"
        label="Underline"
        showLabel={showLabels}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M4 18h12v2H4v-2zM6 2v8c0 2.2 1.8 4 4 4s4-1.8 4-4V2h2v8c0 3.3-2.7 6-6 6s-6-2.7-6-6V2h2z"/>
        </svg>
      </ToolbarButton>
      
      <ToolbarButton
        onClick={toggleStrikethrough}
        active={isStrikethrough}
        tooltip="Strikethrough"
        label="Strike"
        showLabel={showLabels}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M2 10h16v2H2v-2zm3-6h10v2H5V4zm0 12h10v-2H5v2z"/>
        </svg>
      </ToolbarButton>
      
      <ToolbarButton
        onClick={toggleCode}
        active={isCode}
        tooltip="Code (Ctrl+E)"
        label="Code"
        showLabel={showLabels}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M6.5 8L4 10.5 6.5 13l1-1L5.5 10.5 7.5 9l-1-1zm7 0l-1 1 2 1.5L12.5 12l1 1L16 10.5 13.5 8z"/>
        </svg>
      </ToolbarButton>
    </ToolbarGroup>
  );
}

/**
 * Block formatting toolbar group
 */
export function BlockFormattingGroup({ showLabels = false }: { showLabels?: boolean }) {
  const {
    toggleHeading1,
    toggleHeading2,
    toggleHeading3,
    toggleParagraph,
    toggleBlockquote,
    toggleCodeBlock,
    isHeading1,
    isHeading2,
    isHeading3,
    isParagraph,
    isBlockquote,
    isCodeBlock,
  } = useFormatting();

  return (
    <ToolbarGroup label={showLabels ? 'Blocks' : undefined}>
      <ToolbarButton
        onClick={toggleHeading1}
        active={isHeading1}
        tooltip="Heading 1"
        label="H1"
        showLabel={showLabels}
      >
        <span className="font-bold text-lg">H1</span>
      </ToolbarButton>
      
      <ToolbarButton
        onClick={toggleHeading2}
        active={isHeading2}
        tooltip="Heading 2"
        label="H2"
        showLabel={showLabels}
      >
        <span className="font-bold text-base">H2</span>
      </ToolbarButton>
      
      <ToolbarButton
        onClick={toggleHeading3}
        active={isHeading3}
        tooltip="Heading 3"
        label="H3"
        showLabel={showLabels}
      >
        <span className="font-bold text-sm">H3</span>
      </ToolbarButton>
      
      <ToolbarButton
        onClick={toggleParagraph}
        active={isParagraph}
        tooltip="Paragraph"
        label="P"
        showLabel={showLabels}
      >
        <span className="text-sm">P</span>
      </ToolbarButton>
      
      <ToolbarButton
        onClick={toggleBlockquote}
        active={isBlockquote}
        tooltip="Quote"
        label="Quote"
        showLabel={showLabels}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M6 10c0-2 1.5-3.5 3.5-3.5S13 8 13 10s-1.5 3.5-3.5 3.5c-.5 0-1-.1-1.4-.3L7 15H5l1.4-2.8C5.5 11.5 5 10.8 5 10c0-2.8 2.2-5 5-5s5 2.2 5 5-2.2 5-5 5c-.8 0-1.5-.2-2.2-.5L6 17H4l2.2-3.5C5.3 12.8 5 11.4 5 10z"/>
        </svg>
      </ToolbarButton>
      
      <ToolbarButton
        onClick={toggleCodeBlock}
        active={isCodeBlock}
        tooltip="Code Block"
        label="Code"
        showLabel={showLabels}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M3 4h14a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V5a1 1 0 011-1zm1 2v8h12V6H4zm2 2h8v1H6V8zm0 2h6v1H6v-1z"/>
        </svg>
      </ToolbarButton>
    </ToolbarGroup>
  );
}

/**
 * List formatting toolbar group
 */
export function ListFormattingGroup({ showLabels = false }: { showLabels?: boolean }) {
  const {
    toggleBulletList,
    toggleNumberedList,
    toggleTaskList,
    isBulletList,
    isNumberedList,
    isTaskList,
  } = useFormatting();

  return (
    <ToolbarGroup label={showLabels ? 'Lists' : undefined}>
      <ToolbarButton
        onClick={toggleBulletList}
        active={isBulletList}
        tooltip="Bullet List"
        label="Bullets"
        showLabel={showLabels}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M4 6a2 2 0 100-4 2 2 0 000 4zM4 12a2 2 0 100-4 2 2 0 000 4zM4 18a2 2 0 100-4 2 2 0 000 4zM8 5h10v2H8V5zM8 11h10v2H8v-2zM8 17h10v2H8v-2z"/>
        </svg>
      </ToolbarButton>
      
      <ToolbarButton
        onClick={toggleNumberedList}
        active={isNumberedList}
        tooltip="Numbered List"
        label="Numbers"
        showLabel={showLabels}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M3 4h1v4H3V4zM3 10h1v4H3v-4zM3 16h1v2H3v-2zM6 5h12v2H6V5zM6 11h12v2H6v-2zM6 17h12v2H6v-2z"/>
        </svg>
      </ToolbarButton>
      
      <ToolbarButton
        onClick={toggleTaskList}
        active={isTaskList}
        tooltip="Task List"
        label="Tasks"
        showLabel={showLabels}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      </ToolbarButton>
    </ToolbarGroup>
  );
}

/**
 * History toolbar group (undo/redo)
 */
export function HistoryGroup({ showLabels = false }: { showLabels?: boolean }) {
  const { undo, redo, canUndo, canRedo } = useUndoRedo();

  return (
    <ToolbarGroup label={showLabels ? 'History' : undefined}>
      <ToolbarButton
        onClick={undo}
        disabled={!canUndo}
        tooltip="Undo (Ctrl+Z)"
        label="Undo"
        showLabel={showLabels}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M3 10a7 7 0 0114 0H15l-3-3m0 6l3-3"/>
        </svg>
      </ToolbarButton>
      
      <ToolbarButton
        onClick={redo}
        disabled={!canRedo}
        tooltip="Redo (Ctrl+Y)"
        label="Redo"
        showLabel={showLabels}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M17 10a7 7 0 00-14 0h2l3 3m0-6l-3 3"/>
        </svg>
      </ToolbarButton>
    </ToolbarGroup>
  );
}

/**
 * Default toolbar with common formatting options
 */
export function DefaultToolbar({ showLabels = false }: { showLabels?: boolean }) {
  return (
    <div className="flex items-center gap-2 p-2">
      <HistoryGroup showLabels={showLabels} />
      <ToolbarSeparator />
      <TextFormattingGroup showLabels={showLabels} />
      <ToolbarSeparator />
      <BlockFormattingGroup showLabels={showLabels} />
      <ToolbarSeparator />
      <ListFormattingGroup showLabels={showLabels} />
    </div>
  );
}

/**
 * Main toolbar component
 */
export function Toolbar({
  className,
  children,
  variant = 'default',
  orientation = 'horizontal',
  showLabels = false,
}: ToolbarProps) {
  const editor = usePlateEditorState();

  if (!editor) {
    return null;
  }

  const variantClasses = {
    default: 'bg-white border border-gray-300 shadow-sm',
    compact: 'bg-gray-50 border border-gray-200',
    minimal: 'bg-transparent',
  };

  return (
    <div
      className={cn(
        'flex items-center rounded-lg',
        orientation === 'vertical' && 'flex-col',
        variantClasses[variant],
        className
      )}
      role="toolbar"
      aria-label="Editor toolbar"
    >
      {children || <DefaultToolbar showLabels={showLabels} />}
    </div>
  );
}

// Export default toolbar for convenience
export default Toolbar;