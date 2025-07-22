'use client';

import React from 'react';
import {
  Toolbar,
  ToolbarGroup,
  ToolbarButton,
  ToolbarSeparator,
  type ToolbarProps,
} from '../toolbar';
import { useFormatting } from '../../hooks/use-formatting';

export interface CommentToolbarProps extends Omit<ToolbarProps, 'children'> {
  /** Whether to enable mentions */
  enableMentions?: boolean;
  /** Whether to enable emoji picker */
  enableEmoji?: boolean;
  /** Whether to show character count */
  showCharacterCount?: boolean;
  /** Maximum character count */
  maxLength?: number;
}

/**
 * Comment Toolbar - 评论编辑器工具栏
 * 提供评论场景下的简化工具栏
 */
export const CommentToolbar: React.FC<CommentToolbarProps> = ({
  enableMentions = true,
  enableEmoji = true,
  showCharacterCount = true,
  maxLength = 1000,
  ...props
}) => {
  const { toggleBold, toggleItalic, toggleCode, isBoldActive, isItalicActive, isCodeActive } = useFormatting();

  return (
    <Toolbar {...props} variant="compact">
      {/* 基础格式化 */}
      <ToolbarGroup>
        <ToolbarButton
          onClick={toggleBold}
          isActive={isBoldActive}
          tooltip="粗体 (Ctrl+B)"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z"/>
          </svg>
        </ToolbarButton>
        
        <ToolbarButton
          onClick={toggleItalic}
          isActive={isItalicActive}
          tooltip="斜体 (Ctrl+I)"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z"/>
          </svg>
        </ToolbarButton>
        
        <ToolbarButton
          onClick={toggleCode}
          isActive={isCodeActive}
          tooltip="代码 (Ctrl+`)"
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0L19.2 12l-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/>
          </svg>
        </ToolbarButton>
      </ToolbarGroup>

      {/* 提及和表情 */}
      {(enableMentions || enableEmoji) && (
        <>
          <ToolbarSeparator />
          <ToolbarGroup>
            {enableMentions && (
              <ToolbarButton
                onClick={() => {
                  // 触发提及功能
                  console.log('Insert mention');
                }}
                tooltip="提及用户 (@)"
                size="sm"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1L13.5 2.5L16.17 5.17C15.24 5.06 14.32 5 13.38 5C7.25 5 2.18 8.58 2 15L4 15.01C4.2 9.84 8.3 7 13.38 7C15.32 7 17.13 7.64 18.67 8.72L21 9ZM12 13.5C11.2 13.5 10.5 14.2 10.5 15S11.2 16.5 12 16.5 13.5 15.8 13.5 15 12.8 13.5 12 13.5ZM12 20C16 20 19.5 16.5 19.5 12.5H21.5C21.5 17.5 17.5 22 12 22S2.5 17.5 2.5 12.5H4.5C4.5 16.5 8 20 12 20Z"/>
                </svg>
              </ToolbarButton>
            )}
            
            {enableEmoji && (
              <ToolbarButton
                onClick={() => {
                  // 触发表情选择器
                  console.log('Open emoji picker');
                }}
                tooltip="插入表情"
                size="sm"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12,2C6.48,2 2,6.48 2,12C2,17.52 6.48,22 12,22C17.52,22 22,17.52 22,12C22,6.48 17.52,2 12,2ZM12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20ZM8.5,11C9.33,11 10,10.33 10,9.5C10,8.67 9.33,8 8.5,8C7.67,8 7,8.67 7,9.5C7,10.33 7.67,11 8.5,11ZM15.5,11C16.33,11 17,10.33 17,9.5C17,8.67 16.33,8 15.5,8C14.67,8 14,8.67 14,9.5C14,10.33 14.67,11 15.5,11ZM12,17.5C14.33,17.5 16.31,16.04 17.11,14H6.89C7.69,16.04 9.67,17.5 12,17.5Z"/>
                </svg>
              </ToolbarButton>
            )}
          </ToolbarGroup>
        </>
      )}
    </Toolbar>
  );
};

export default CommentToolbar;