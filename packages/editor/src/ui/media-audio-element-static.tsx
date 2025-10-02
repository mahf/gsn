import React from 'react';

import type { SlateElementProps } from 'platejs';
import type { TAudioElement } from 'platejs-media';

import { cn } from '@udecode/cn';
import { SlateElement } from 'platejs';

export function MediaAudioElementStatic({
  children,
  className,
  ...props
}: SlateElementProps) {
  const { url } = props.element as TAudioElement;

  return (
    <SlateElement className={cn(className, 'mb-1')} {...props}>
      <figure className="group relative cursor-default">
        <div className="h-16">
          <audio className="size-full" src={url} controls />
        </div>
      </figure>
      {children}
    </SlateElement>
  );
}
