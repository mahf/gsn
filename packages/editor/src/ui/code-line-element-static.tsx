import React from 'react';

import type { SlateElementProps } from 'platejs';

import { SlateElement } from 'platejs';

export const CodeLineElementStatic = ({
  children,
  ...props
}: SlateElementProps) => {
  return <SlateElement {...props}>{children}</SlateElement>;
};
