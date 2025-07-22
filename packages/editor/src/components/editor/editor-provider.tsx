'use client';

import * as React from 'react';
import { PlateProvider } from '@platejs/react';
import { TooltipProvider } from '@gsn/design';
import { createDefaultPlugins } from '../../plugins';
import type { EditorConfig, GSNEditor } from '../../types';

export interface EditorProviderProps extends EditorConfig {
  children: React.ReactNode;
  editor?: GSNEditor;
  value?: any;
  onChange?: (value: any) => void;
}

export function EditorProvider({
  children,
  editor,
  plugins = createDefaultPlugins(),
  initialValue,
  value,
  onChange,
  readOnly = false,
  ...props
}: EditorProviderProps) {
  return (
    <TooltipProvider>
      <PlateProvider
        editor={editor}
        plugins={plugins}
        initialValue={initialValue}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        {...props}
      >
        {children}
      </PlateProvider>
    </TooltipProvider>
  );
}