'use client';

export interface CommentPluginOptions {
  enableMentions?: boolean;
  enableEmoji?: boolean;
  maxLength?: number;
}

export function createCommentPlugins(options: CommentPluginOptions = {}) {
  return [
    // Comment-specific plugins would go here
  ];
}