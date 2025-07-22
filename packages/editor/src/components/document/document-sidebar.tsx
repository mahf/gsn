'use client';

import React from 'react';

export interface DocumentSidebarProps {
  /** Active tab */
  activeTab: 'outline' | 'comments' | 'suggestions';
  /** Tab change callback */
  onTabChange: (tab: 'outline' | 'comments' | 'suggestions') => void;
  /** Whether to enable comments */
  enableComments?: boolean;
  /** Whether to enable suggestions */
  enableSuggestions?: boolean;
  /** Sidebar content */
  children?: React.ReactNode;
  /** Custom className */
  className?: string;
}

/**
 * Document Sidebar - 文档编辑器侧边栏
 * 提供大纲、评论、建议等功能面板
 */
export const DocumentSidebar: React.FC<DocumentSidebarProps> = ({
  activeTab,
  onTabChange,
  enableComments = false,
  enableSuggestions = false,
  children,
  className = '',
}) => {
  const tabs = [
    { id: 'outline' as const, label: '大纲', icon: 'outline' },
    ...(enableComments ? [{ id: 'comments' as const, label: '评论', icon: 'comments' }] : []),
    ...(enableSuggestions ? [{ id: 'suggestions' as const, label: '建议', icon: 'suggestions' }] : []),
  ];

  const getTabIcon = (icon: string) => {
    switch (icon) {
      case 'outline':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 9h14V7H3v2zm0 4h14v-2H3v2zm0 4h14v-2H3v2zm16 0h2v-2h-2v2zm0-10v2h2V7h-2zm0 6h2v-2h-2v2z"/>
          </svg>
        );
      case 'comments':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21.99 4c0-1.1-.89-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18zM18 14H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
          </svg>
        );
      case 'suggestions':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`document-sidebar ${className}`}>
      {/* 标签页导航 */}
      <div className="sidebar-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`sidebar-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}
            title={tab.label}
          >
            {getTabIcon(tab.icon)}
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 标签页内容 */}
      <div className="sidebar-content">
        {children}
      </div>
    </div>
  );
};

export default DocumentSidebar;