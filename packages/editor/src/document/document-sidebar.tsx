'use client';

import React from 'react';

export interface DocumentSidebarProps {
  activeTab: 'outline' | 'comments' | 'suggestions';
  onTabChange: (tab: 'outline' | 'comments' | 'suggestions') => void;
  enableComments?: boolean;
  enableSuggestions?: boolean;
  children?: React.ReactNode;
}

export const DocumentSidebar: React.FC<DocumentSidebarProps> = ({
  activeTab,
  onTabChange,
  enableComments,
  enableSuggestions,
  children,
}) => {
  return (
    <div className="document-sidebar">
      {children}
    </div>
  );
};

export const DocumentOutline: React.FC = () => {
  return (
    <div className="document-outline">
      <h3>大纲</h3>
      <p>文档大纲功能开发中...</p>
    </div>
  );
};

export default DocumentSidebar;