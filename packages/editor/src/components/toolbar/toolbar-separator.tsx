'use client';

import * as React from 'react';
import { ToolbarSeparator as DesignToolbarSeparator } from '@gsn/design';
import { cn } from '@gsn/design/lib/utils';

export interface ToolbarSeparatorProps {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}

export function GSNToolbarSeparator({
  className,
  orientation = 'vertical',
  ...props
}: ToolbarSeparatorProps) {
  return (
    <DesignToolbarSeparator
      className={cn(
        orientation === 'vertical' 
          ? 'mx-2 my-1 w-px h-6 bg-border' 
          : 'my-2 mx-1 h-px w-6 bg-border',
        className
      )}
      {...props}
    />
  );
}

// Export for convenience
export { DesignToolbarSeparator as ToolbarSeparator };