'use client';

import * as React from 'react';
import { usePlateEditorRef } from '@platejs/react';
import { ToolbarButton as DesignToolbarButton, MarkToolbarButton } from '@gsn/design';
import { cn } from '@gsn/design/lib/utils';
import type { GSNEditor } from '../../types';

export interface ToolbarButtonProps {
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
  pressed?: boolean;
  isDropdown?: boolean;
  size?: 'default' | 'sm' | 'lg' | 'xs' | 'sms';
  variant?: 'default' | 'outline';
  tooltip?: React.ReactNode;
  onClick?: () => void;
  editor?: GSNEditor;
}

export function GSNToolbarButton({
  children,
  className,
  disabled = false,
  pressed,
  isDropdown = false,
  size = 'sm',
  variant = 'default',
  tooltip,
  onClick,
  editor,
  ...props
}: ToolbarButtonProps) {
  const editorRef = usePlateEditorRef();
  const editorInstance = editor || editorRef;

  return (
    <DesignToolbarButton
      className={cn(className)}
      disabled={disabled}
      pressed={pressed}
      isDropdown={isDropdown}
      size={size}
      variant={variant}
      tooltip={tooltip}
      onClick={onClick}
      {...props}
    >
      {children}
    </DesignToolbarButton>
  );
}

// Mark-specific toolbar button
export interface MarkToolbarButtonProps {
  nodeType: string;
  className?: string;
  size?: 'default' | 'sm' | 'lg' | 'xs' | 'sms';
  variant?: 'default' | 'outline';
  tooltip?: React.ReactNode;
  children?: React.ReactNode;
}

export function GSNMarkToolbarButton({
  nodeType,
  className,
  size = 'sm',
  variant = 'default',
  tooltip,
  children,
  ...props
}: MarkToolbarButtonProps) {
  return (
    <MarkToolbarButton
      nodeType={nodeType}
      className={cn(className)}
      size={size}
      variant={variant}
      tooltip={tooltip}
      {...props}
    >
      {children}
    </MarkToolbarButton>
  );
}

// Export for convenience
export { MarkToolbarButton };