'use client';

import React, { forwardRef } from 'react';
import { Editor, type EditorProps, type EditorRef } from '../components/editor';
import { CommentToolbar } from './comment-toolbar';
import { createCommentPlugins } from './comment-plugins';

export interface CommentEditorProps extends Omit<EditorProps, 'plugins' | 'toolbar'> {
  /** Custom plugins to add to the comment editor */
  additionalPlugins?: any[];
  /** Whether to show the comment toolbar */
  showToolbar?: boolean;
  /** Custom toolbar component */
  customToolbar?: React.ReactNode;
  /** Whether to enable mentions */
  enableMentions?: boolean;
  /** Whether to enable emoji picker */
  enableEmoji?: boolean;
  /** Maximum character count */
  maxLength?: number;
  /** Comment author */
  author?: {
    id: string;
    name: string;
    avatar?: string;
  };
  /** Whether this is a reply to another comment */
  isReply?: boolean;
  /** Parent comment ID if this is a reply */
  parentCommentId?: string;
}

/**
 * Comment Editor - 评论编辑器
 * 专为评论和回复设计的轻量级编辑器
 */
export const CommentEditor = forwardRef<EditorRef, CommentEditorProps>((
  {
    additionalPlugins = [],
    showToolbar = true,
    customToolbar,
    enableMentions = true,
    enableEmoji = true,
    maxLength = 500,
    author,
    isReply = false,
    parentCommentId,
    ...props
  },
  ref
) => {
  const plugins = React.useMemo(
    () => [
      ...createCommentPlugins({
        enableMentions,
        enableEmoji,
        maxLength,
      }),
      ...additionalPlugins,
    ],
    [additionalPlugins, enableMentions, enableEmoji, maxLength]
  );

  const toolbar = React.useMemo(() => {
    if (!showToolbar) return null;
    return customToolbar || (
      <CommentToolbar
        enableMentions={enableMentions}
        enableEmoji={enableEmoji}
        maxLength={maxLength}
        isReply={isReply}
      />
    );
  }, [showToolbar, customToolbar, enableMentions, enableEmoji, maxLength, isReply]);

  return (
    <div className={`comment-editor-container ${isReply ? 'reply-mode' : ''}`}>
      {author && (
        <div className="comment-author">
          {author.avatar && (
            <img 
              src={author.avatar} 
              alt={author.name}
              className="author-avatar"
            />
          )}
          <span className="author-name">{author.name}</span>
          {isReply && parentCommentId && (
            <span className="reply-indicator">回复</span>
          )}
        </div>
      )}
      
      <Editor
        {...props}
        ref={ref}
        plugins={plugins}
        toolbar={toolbar}
        variant="comment"
        showToolbar={showToolbar}
        showFloatingToolbar={false}
        placeholder={props.placeholder || (isReply ? '写下你的回复...' : '写下你的评论...')}
        className={`comment-editor ${props.className || ''}`}
      />
      
      {maxLength && (
        <div className="comment-footer">
          <span className="character-count">
            {/* Character count would be implemented here */}
            0 / {maxLength}
          </span>
        </div>
      )}
    </div>
  );
});

CommentEditor.displayName = 'CommentEditor';

export default CommentEditor;