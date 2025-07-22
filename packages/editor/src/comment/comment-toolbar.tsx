'use client';

import React from 'react';
import { Toolbar, ToolbarGroup, ToolbarSeparator } from '../components/toolbar';

export interface CommentToolbarProps {
  enableMentions?: boolean;
  enableEmoji?: boolean;
  maxLength?: number;
  isReply?: boolean;
}

export const CommentToolbar: React.FC<CommentToolbarProps> = ({
  enableMentions,
  enableEmoji,
  maxLength,
  isReply,
}) => {
  return (
    <Toolbar>
      <ToolbarGroup>
        {/* Comment toolbar content */}
        <div>Comment Toolbar</div>
      </ToolbarGroup>
    </Toolbar>
  );
};

export default CommentToolbar;