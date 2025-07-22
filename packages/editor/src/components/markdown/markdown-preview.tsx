'use client';

import React, { useMemo } from 'react';
import { cn } from '../../utils/cn';

export interface MarkdownPreviewProps {
  /** Markdown content to preview */
  content: string;
  /** Custom CSS class */
  className?: string;
  /** Whether to enable math rendering */
  enableMath?: boolean;
  /** Whether to enable mermaid diagrams */
  enableMermaid?: boolean;
  /** Whether to enable syntax highlighting */
  enableSyntaxHighlighting?: boolean;
  /** Custom markdown renderer */
  renderer?: (content: string) => string;
  /** Loading state */
  loading?: boolean;
}

/**
 * Markdown Preview - Markdown预览组件
 * 渲染Markdown内容为HTML预览
 */
export const MarkdownPreview: React.FC<MarkdownPreviewProps> = ({
  content,
  className,
  enableMath = true,
  enableMermaid = false,
  enableSyntaxHighlighting = true,
  renderer,
  loading = false,
}) => {
  // 简单的Markdown渲染器（实际项目中应使用marked、remark等库）
  const renderMarkdown = useMemo(() => {
    if (renderer) {
      return renderer(content);
    }

    // 基础Markdown渲染逻辑
    let html = content
      // 标题
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      // 粗体和斜体
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      // 删除线
      .replace(/~~(.*?)~~/g, '<del>$1</del>')
      // 行内代码
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      // 链接
      .replace(/\[([^\]]+)\]\(([^\)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
      // 图片
      .replace(/!\[([^\]]*)\]\(([^\)]+)\)/g, '<img src="$2" alt="$1" />')
      // 水平线
      .replace(/^---$/gm, '<hr />')
      // 引用
      .replace(/^> (.*)$/gm, '<blockquote>$1</blockquote>')
      // 无序列表
      .replace(/^- (.*)$/gm, '<li>$1</li>')
      // 有序列表
      .replace(/^\d+\. (.*)$/gm, '<li>$1</li>')
      // 换行
      .replace(/\n/g, '<br />');

    // 包装列表项
    html = html.replace(/(<li>.*<\/li>)/gs, (match) => {
      if (match.includes('1.')) {
        return `<ol>${match}</ol>`;
      }
      return `<ul>${match}</ul>`;
    });

    // 代码块处理
    html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
      const lines = code.trim().split('\n');
      const language = lines[0] || '';
      const codeContent = lines.slice(1).join('\n');
      
      return `<pre><code class="language-${language}">${codeContent}</code></pre>`;
    });

    // 数学公式处理（简单替换，实际应使用KaTeX或MathJax）
    if (enableMath) {
      html = html
        .replace(/\$\$([^$]+)\$\$/g, '<div class="math-block">$1</div>')
        .replace(/\$([^$]+)\$/g, '<span class="math-inline">$1</span>');
    }

    // 表格处理
    html = html.replace(/\|(.+)\|/g, (match, content) => {
      const cells = content.split('|').map(cell => cell.trim());
      const cellsHtml = cells.map(cell => `<td>${cell}</td>`).join('');
      return `<tr>${cellsHtml}</tr>`;
    });

    return html;
  }, [content, renderer, enableMath]);

  if (loading) {
    return (
      <div className={cn(
        'flex items-center justify-center h-full min-h-[200px]',
        'text-muted-foreground',
        className
      )}>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          <span>渲染中...</span>
        </div>
      </div>
    );
  }

  if (!content.trim()) {
    return (
      <div className={cn(
        'flex flex-col items-center justify-center h-full min-h-[200px]',
        'text-muted-foreground text-center',
        className
      )}>
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="mb-4 opacity-50"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14,2 14,8 20,8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10,9 9,9 8,9" />
        </svg>
        <p className="text-sm">开始输入Markdown内容...</p>
        <p className="text-xs mt-1 opacity-70">支持标题、列表、链接、图片等格式</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'prose prose-sm max-w-none',
        'prose-headings:font-semibold prose-headings:text-foreground',
        'prose-p:text-foreground prose-p:leading-relaxed',
        'prose-a:text-primary prose-a:no-underline hover:prose-a:underline',
        'prose-strong:text-foreground prose-strong:font-semibold',
        'prose-code:text-foreground prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-sm',
        'prose-pre:bg-muted prose-pre:border prose-pre:rounded-lg prose-pre:p-4',
        'prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:pl-4 prose-blockquote:italic',
        'prose-ul:list-disc prose-ol:list-decimal',
        'prose-li:text-foreground',
        'prose-table:border-collapse prose-table:border prose-table:border-border',
        'prose-th:border prose-th:border-border prose-th:bg-muted prose-th:p-2 prose-th:font-semibold',
        'prose-td:border prose-td:border-border prose-td:p-2',
        'prose-hr:border-border',
        'prose-img:rounded-lg prose-img:shadow-sm',
        // 数学公式样式
        '[&_.math-block]:bg-muted [&_.math-block]:p-4 [&_.math-block]:rounded-lg [&_.math-block]:text-center [&_.math-block]:font-mono',
        '[&_.math-inline]:bg-muted [&_.math-inline]:px-1 [&_.math-inline]:py-0.5 [&_.math-inline]:rounded [&_.math-inline]:font-mono',
        // 代码高亮样式
        enableSyntaxHighlighting && [
          '[&_pre]:bg-slate-900 [&_pre]:text-slate-100',
          '[&_code]:text-slate-100',
          '[&_.language-javascript]:text-yellow-300',
          '[&_.language-typescript]:text-blue-300',
          '[&_.language-python]:text-green-300',
          '[&_.language-css]:text-pink-300',
          '[&_.language-html]:text-orange-300',
        ],
        className
      )}
      dangerouslySetInnerHTML={{ __html: renderMarkdown }}
    />
  );
};

export default MarkdownPreview;