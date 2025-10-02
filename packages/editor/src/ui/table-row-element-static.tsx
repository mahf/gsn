import React from 'react';

import type { SlateElementProps } from 'platejs';

import { cn } from '@udecode/cn';
import { SlateElement } from 'platejs';

export function TableRowElementStatic({
  children,
  className,
  ...props
}: SlateElementProps) {
  return (
    <SlateElement as="tr" className={cn(className, 'h-full')} {...props}>
      {children}
    </SlateElement>
  );
}
