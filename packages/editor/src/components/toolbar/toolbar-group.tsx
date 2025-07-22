'use client';

import * as React from 'react';
import { ToolbarGroup as DesignToolbarGroup } from '@gsn/design';
import { cn } from '@gsn/design/lib/utils';

export interface ToolbarGroupProps {
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function GSNToolbarGroup({
  children,
  className,
  style,
  ...props
}: ToolbarGroupProps) {
  return (
    <DesignToolbarGroup
      className={cn('flex items-center gap-1', className)}
      style={style}
      {...props}
    >
      {children}
    </DesignToolbarGroup>
  );
}

// Export for convenience
export { DesignToolbarGroup as ToolbarGroup };