'use client';

import React from 'react';
import { Toolbar, ToolbarGroup, ToolbarSeparator } from '../components/toolbar';

export interface MarkdownToolbarProps {
  showPreview?: boolean;
  livePreview?: boolean;
}

export const MarkdownToolbar: React.FC<MarkdownToolbarProps> = ({
  showPreview,
  livePreview,
}) => {
  return (
    <Toolbar>
      <ToolbarGroup>
        {/* Markdown toolbar content */}
        <div>Markdown Toolbar</div>
      </ToolbarGroup>
    </Toolbar>
  );
};

export default MarkdownToolbar;