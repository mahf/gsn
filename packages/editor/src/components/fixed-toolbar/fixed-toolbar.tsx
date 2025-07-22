'use client';

import * as React from 'react';
import { usePlateEditorRef } from '@platejs/react';
import { FixedToolbar as DesignFixedToolbar } from '@gsn/design';
import { cn } from '@gsn/design/lib/utils';
import type { FixedToolbarProps } from '../../types';

export interface GSNFixedToolbarProps extends FixedToolbarProps {
  children?: React.ReactNode;
}

export function GSNFixedToolbar({
  editor,
  config,
  className,
  style,
  position = 'top',
  sticky = false,
  children,
  ...props
}: GSNFixedToolbarProps) {
  const editorRef = usePlateEditorRef();
  const editorInstance = editor || editorRef;

  return (
    <DesignFixedToolbar
      className={cn(
        'border-b border-border bg-background',
        position === 'top' ? 'border-b' : 'border-t',
        sticky && (position === 'top' ? 'sticky top-0' : 'sticky bottom-0'),
        className
      )}
      style={style}
      {...props}
    >
      {children}
    </DesignFixedToolbar>
  );
}

// Export for convenience
export { DesignFixedToolbar as FixedToolbar };