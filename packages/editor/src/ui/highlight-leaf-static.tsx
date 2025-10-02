import React from 'react';

import type { SlateLeafProps } from 'platejs';

import { cn } from '@udecode/cn';
import { SlateLeaf } from 'platejs';

export function HighlightLeafStatic({
  children,
  className,
  ...props
}: SlateLeafProps) {
  return (
    <SlateLeaf
      as="mark"
      className={cn(className, 'bg-highlight/30 text-inherit')}
      {...props}
    >
      {children}
    </SlateLeaf>
  );
}
