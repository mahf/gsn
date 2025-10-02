import React from 'react';

import type { SlateElementProps } from 'platejs';

import { cn } from '@udecode/cn';
import { SlateElement } from 'platejs';

export const BlockquoteElementStatic = ({
  children,
  className,
  ...props
}: SlateElementProps) => {
  return (
    <SlateElement
      as="blockquote"
      className={cn(className, 'my-1 border-l-2 pl-6 italic')}
      {...props}
    >
      {children}
    </SlateElement>
  );
};
