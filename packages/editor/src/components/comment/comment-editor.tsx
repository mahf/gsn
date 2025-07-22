'use client';

import React, { forwardRef } from 'react';
import { Editor, type EditorProps, type EditorRef } from '../editor';
import { CommentToolbar } from './comment-toolbar';
import { createCommentPlugins } from './comment-plugins';

export interface CommentEditorProps extends Omit<EditorProps, 'plugins' | 'toolbar'> {
  /** Custom plugins to add to the comment editor */
  additionalPlugins?: any[];
  /** Whether to show the comment toolbar */
  showToolbar?: boolean;
  /** Custom toolbar component */
  customToolbar?: React.ReactNode;
  /** Maximum character count for comments */
  maxLength?: number;
  /** Whether to show character count */
  showCharacterCount?: boolean;
  /** Whether to enable mentions */
  enableMentions?: boolean;
  /** Whether to enable emoji picker */
  enableEmoji?: boolean;
}

/**
 * Comment Editor - 评论编辑器
 * 专为评论场景设计的轻量级编辑器
 */
export const CommentEditor = forwardRef<EditorRef, CommentEditorProps>((
  {
    additionalPlugins = [],
    showToolbar = true,
    customToolbar,
    maxLength = 1000,
    showCharacterCount = true,
    enableMentions = true,
    enableEmoji = true,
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
        showCharacterCount={showCharacterCount}
        maxLength={maxLength}
      />
    );
  }, [showToolbar, customToolbar, enableMentions, enableEmoji, showCharacterCount, maxLength]);

  return (
    <div className="comment-editor-container">
      <Editor
        {...props}
        ref={ref}
        plugins={plugins}
        toolbar={toolbar}
        variant="simple"
        showToolbar={showToolbar}
        showFloatingToolbar={false}
        placeholder={props.placeholder || '写下你的评论...'}
        className={`comment-editor ${props.className || ''}`}
      />
      {showCharacterCount && (
        <div className="comment-editor-footer">
          <div className="character-count">
            <span className="current">0</span>
            <span className="separator">/</span>
            <span className="max">{maxLength}</span>
          </div>
        </div>
      )}
    </div>
  );
});

CommentEditor.displayName = 'CommentEditor';

export default CommentEditor;