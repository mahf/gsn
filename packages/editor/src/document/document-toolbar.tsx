'use client';

import React from 'react';
import { Toolbar, ToolbarGroup, ToolbarSeparator } from '../components/toolbar';

export interface DocumentToolbarProps {
  title?: string;
  metadata?: any;
  enableCollaboration?: boolean;
  enableComments?: boolean;
  enableSuggestions?: boolean;
  onToggleSidebar?: () => void;
  sidebarCollapsed?: boolean;
}

export const DocumentToolbar: React.FC<DocumentToolbarProps> = ({
  title,
  metadata,
  enableCollaboration,
  enableComments,
  enableSuggestions,
  onToggleSidebar,
  sidebarCollapsed,
}) => {
  return (
    <Toolbar>
      <ToolbarGroup>
        {/* Document toolbar content */}
        <div>Document Toolbar</div>
      </ToolbarGroup>
    </Toolbar>
  );
};

export default DocumentToolbar;