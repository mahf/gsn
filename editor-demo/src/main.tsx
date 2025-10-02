import React from 'react';
import { createRoot } from 'react-dom/client';
import { ClassicEditor } from '../packages/editor/src/components/classic/classic-editor';
import { DocumentEditor } from '../packages/editor/src/components/document/document-editor';
import { MarkdownEditor } from '../packages/editor/src/components/markdown/markdown-editor';
import { CommentEditor } from '../packages/editor/src/components/comment/comment-editor';

// 渲染经典编辑器
const classicContainer = document.getElementById('classic-editor');
if (classicContainer) {
  const classicRoot = createRoot(classicContainer);
  classicRoot.render(
    <ClassicEditor 
      placeholder="开始输入内容..."
      showToolbar={true}
    />
  );
}

// 渲染文档编辑器
const documentContainer = document.getElementById('document-editor');
if (documentContainer) {
  const documentRoot = createRoot(documentContainer);
  documentRoot.render(
    <DocumentEditor 
      placeholder="创建您的文档..."
    />
  );
}

// 渲染Markdown编辑器
const markdownContainer = document.getElementById('markdown-editor');
if (markdownContainer) {
  const markdownRoot = createRoot(markdownContainer);
  markdownRoot.render(
    <MarkdownEditor 
      placeholder="输入Markdown内容..."
    />
  );
}

// 渲染评论编辑器
const commentContainer = document.getElementById('comment-editor');
if (commentContainer) {
  const commentRoot = createRoot(commentContainer);
  commentRoot.render(
    <CommentEditor 
      placeholder="添加评论..."
    />
  );
}