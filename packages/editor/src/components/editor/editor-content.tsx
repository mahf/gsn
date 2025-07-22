'use client';

import * as React from 'react';
import { PlateContent } from '@platejs/react';
import { Editor as DesignEditor } from '@gsn/design';
import { cn } from '@gsn/design/lib/utils';

export interface EditorContentProps {
  className?: string;
  placeholder?: string;
  readOnly?: boolean;
  autoFocus?: boolean;
  spellCheck?: boolean;
  disabled?: boolean;
  focused?: boolean;
  variant?: 'default' | 'ghost' | 'outline';
}

export const EditorContent = React.forwardRef<
  HTMLDivElement,
  EditorContentProps
>((
  {
    className,
    placeholder = 'Start typing...',
    readOnly = false,
    autoFocus = false,
    spellCheck = true,
    disabled = false,
    focused = false,
    variant = 'default',
    ...props
  },
  ref
) => {
  return (
    <DesignEditor
      ref={ref}
      className={cn(
        'min-h-[200px] w-full',
        focused && 'focused',
        (readOnly || disabled) && 'disabled',
        className
      )}
      placeholder={placeholder}
      readOnly={readOnly}
      autoFocus={autoFocus}
      spellCheck={spellCheck}
      disabled={disabled}
      focused={focused}
      variant={variant}
      asChild
      {...props}
    >
      <PlateContent className="outline-none" />
    </DesignEditor>
  );
});

EditorContent.displayName = 'EditorContent';