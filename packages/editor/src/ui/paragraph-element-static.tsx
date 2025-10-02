import React from 'react';

import type { SlateElementProps } from 'platejs';

import { cn } from '@udecode/cn';
import { SlateElement } from 'platejs';

export const ParagraphElementStatic = ({
  children,
  className,
  ...props
}: SlateElementProps) => {
  return (
    <SlateElement className={cn(className, 'm-0 px-0 py-1')} {...props}>
      {children}
    </SlateElement>
  );
};
