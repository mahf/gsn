'use client';

// 导入所有文档编辑器需要的插件
import { createBasicElementsPlugin } from '../../plugins/basic-elements';
import { createBasicMarksPlugin } from '../../plugins/basic-marks';
import { createListPlugin } from '../../plugins/list';
import { createLinkPlugin } from '../../plugins/link';
import { createTablePlugin } from '../../plugins/table';
import { createImagePlugin } from '../../plugins/image';
import { createMediaPlugin } from '../../plugins/media';
import { createAlignmentPlugin } from '../../plugins/alignment';
import { createIndentPlugin } from '../../plugins/indent';
import { createLineHeightPlugin } from '../../plugins/line-height';
import { createFontPlugin } from '../../plugins/font';
import { createColorPlugin } from '../../plugins/color';
import { createHighlightPlugin } from '../../plugins/highlight';
import { createAutoformatPlugin } from '../../plugins/autoformat';
import { createExitBreakPlugin } from '../../plugins/exit-break';
import { createSoftBreakPlugin } from '../../plugins/soft-break';
import { createResetNodePlugin } from '../../plugins/reset-node';
import { createSelectOnBackspacePlugin } from '../../plugins/select-on-backspace';
import { createTrailingBlockPlugin } from '../../plugins/trailing-block';
import { createNormalizeTypesPlugin } from '../../plugins/normalize-types';
import { createNodeIdPlugin } from '../../plugins/node-id';
import { createDeletePlugins } from '../../plugins/delete-plugins';
import { createDeserializersPlugin } from '../../plugins/deserializers';
import { createSerializersPlugin } from '../../plugins/serializers';
import { createDndPlugin } from '../../plugins/dnd';
import { createTocPlugin } from '../../plugins/toc';
import { createCommentsPlugin } from '../../plugins/comments';
import { createSuggestionsPlugin } from '../../plugins/suggestions';
import { createCollaborationPlugin } from '../../plugins/collaboration';
import { createMentionPlugin } from '../../plugins/mention';
import { createEmojiPlugin } from '../../plugins/emoji';
import { createMathPlugin } from '../../plugins/math';
import { createCodeBlockPlugin } from '../../plugins/code-block';
import { createHorizontalRulePlugin } from '../../plugins/horizontal-rule';
import { createBlockquotePlugin } from '../../plugins/blockquote';
import { createCalloutPlugin } from '../../plugins/callout';
import { createTogglePlugin } from '../../plugins/toggle';
import { createDatePlugin } from '../../plugins/date';
import { createExcalidrawPlugin } from '../../plugins/excalidraw';

/**
 * 文档编辑器插件配置选项
 */
export interface DocumentPluginOptions {
  /** 是否启用协作功能 */
  enableCollaboration?: boolean;
  /** 是否启用评论功能 */
  enableComments?: boolean;
  /** 是否启用建议功能 */
  enableSuggestions?: boolean;
  /** 是否启用表格功能 */
  enableTable?: boolean;
  /** 是否启用图片功能 */
  enableImage?: boolean;
  /** 是否启用媒体功能 */
  enableMedia?: boolean;
  /** 是否启用数学公式 */
  enableMath?: boolean;
  /** 是否启用代码块 */
  enableCodeBlock?: boolean;
  /** 是否启用绘图功能 */
  enableDrawing?: boolean;
  /** 是否启用提及功能 */
  enableMentions?: boolean;
  /** 是否启用表情功能 */
  enableEmoji?: boolean;
  /** 是否启用目录功能 */
  enableToc?: boolean;
  /** 是否启用拖拽功能 */
  enableDragDrop?: boolean;
}

/**
 * 创建文档编辑器插件配置
 * 包含完整的文档编辑功能
 */
export function createDocumentPlugins(options: DocumentPluginOptions = {}) {
  const {
    enableCollaboration = false,
    enableComments = false,
    enableSuggestions = false,
    enableTable = true,
    enableImage = true,
    enableMedia = true,
    enableMath = true,
    enableCodeBlock = true,
    enableDrawing = false,
    enableMentions = true,
    enableEmoji = true,
    enableToc = true,
    enableDragDrop = true,
  } = options;

  const plugins = [
    // 核心插件
    createNodeIdPlugin(),
    createNormalizeTypesPlugin(),
    
    // 基础元素和标记
    createBasicElementsPlugin({
      enableHeadings: true,
      enableBlockquote: true,
      enableCodeBlock: enableCodeBlock,
    }),
    createBasicMarksPlugin({
      enableBold: true,
      enableItalic: true,
      enableUnderline: true,
      enableStrikethrough: true,
      enableCode: true,
      enableSubscript: true,
      enableSuperscript: true,
    }),
    
    // 块级元素
    createBlockquotePlugin(),
    createCalloutPlugin(),
    createTogglePlugin(),
    createHorizontalRulePlugin(),
  ];

  // 列表功能
  plugins.push(createListPlugin());
  
  // 链接功能
  plugins.push(createLinkPlugin());
  
  // 表格功能
  if (enableTable) {
    plugins.push(createTablePlugin());
  }
  
  // 图片和媒体
  if (enableImage) {
    plugins.push(createImagePlugin());
  }
  
  if (enableMedia) {
    plugins.push(createMediaPlugin());
  }
  
  // 代码块
  if (enableCodeBlock) {
    plugins.push(createCodeBlockPlugin());
  }
  
  // 数学公式
  if (enableMath) {
    plugins.push(createMathPlugin());
  }
  
  // 绘图功能
  if (enableDrawing) {
    plugins.push(createExcalidrawPlugin());
  }
  
  // 格式化功能
  plugins.push(
    createAlignmentPlugin(),
    createIndentPlugin(),
    createLineHeightPlugin(),
    createFontPlugin(),
    createColorPlugin(),
    createHighlightPlugin()
  );
  
  // 交互功能
  if (enableMentions) {
    plugins.push(createMentionPlugin());
  }
  
  if (enableEmoji) {
    plugins.push(createEmojiPlugin());
  }
  
  plugins.push(createDatePlugin());
  
  // 目录功能
  if (enableToc) {
    plugins.push(createTocPlugin());
  }
  
  // 协作功能
  if (enableCollaboration) {
    plugins.push(createCollaborationPlugin());
  }
  
  if (enableComments) {
    plugins.push(createCommentsPlugin());
  }
  
  if (enableSuggestions) {
    plugins.push(createSuggestionsPlugin());
  }
  
  // 拖拽功能
  if (enableDragDrop) {
    plugins.push(createDndPlugin());
  }
  
  // 自动格式化
  plugins.push(createAutoformatPlugin({
    rules: [
      // 标题
      {
        mode: 'block',
        type: 'h1',
        match: '# ',
      },
      {
        mode: 'block',
        type: 'h2',
        match: '## ',
      },
      {
        mode: 'block',
        type: 'h3',
        match: '### ',
      },
      {
        mode: 'block',
        type: 'h4',
        match: '#### ',
      },
      {
        mode: 'block',
        type: 'h5',
        match: '##### ',
      },
      {
        mode: 'block',
        type: 'h6',
        match: '###### ',
      },
      // 列表
      {
        mode: 'block',
        type: 'ul',
        match: ['* ', '- ', '+ '],
      },
      {
        mode: 'block',
        type: 'ol',
        match: '1. ',
      },
      // 引用
      {
        mode: 'block',
        type: 'blockquote',
        match: '> ',
      },
      // 代码块
      {
        mode: 'block',
        type: 'code_block',
        match: '```',
      },
      // 分割线
      {
        mode: 'block',
        type: 'hr',
        match: ['---', '***', '___'],
      },
      // 文本格式
      {
        mode: 'mark',
        type: 'bold',
        match: '**',
      },
      {
        mode: 'mark',
        type: 'italic',
        match: '*',
      },
      {
        mode: 'mark',
        type: 'code',
        match: '`',
      },
      {
        mode: 'mark',
        type: 'strikethrough',
        match: '~~',
      },
    ],
  }));

  // 键盘行为插件
  plugins.push(
    createExitBreakPlugin({
      rules: [
        {
          hotkey: 'mod+enter',
          query: {
            start: true,
            end: true,
          },
        },
        {
          hotkey: 'mod+shift+enter',
          before: true,
        },
        {
          hotkey: 'enter',
          query: {
            start: true,
            end: true,
            allow: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote'],
          },
        },
      ],
    }),
    createSoftBreakPlugin({
      rules: [
        { hotkey: 'shift+enter' },
        {
          hotkey: 'enter',
          query: {
            allow: ['code_block', 'blockquote', 'td'],
          },
        },
      ],
    }),
    createResetNodePlugin({
      rules: [
        {
          types: ['blockquote', 'todo', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
          defaultType: 'p',
          hotkey: 'Enter',
          predicate: () => true,
        },
        {
          types: ['blockquote', 'todo', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
          defaultType: 'p',
          hotkey: 'Backspace',
          predicate: () => true,
        },
      ],
    }),
    createSelectOnBackspacePlugin(),
    createTrailingBlockPlugin({
      type: 'p',
    })
  );

  // 删除和序列化插件
  plugins.push(
    createDeletePlugins(),
    createDeserializersPlugin(),
    createSerializersPlugin()
  );

  return plugins;
}

/**
 * 创建简化的文档编辑器插件
 * 适用于轻量级文档编辑场景
 */
export function createSimpleDocumentPlugins() {
  return createDocumentPlugins({
    enableCollaboration: false,
    enableComments: false,
    enableSuggestions: false,
    enableTable: true,
    enableImage: true,
    enableMedia: false,
    enableMath: false,
    enableCodeBlock: true,
    enableDrawing: false,
    enableMentions: false,
    enableEmoji: false,
    enableToc: true,
    enableDragDrop: true,
  });
}

/**
 * 创建协作文档编辑器插件
 * 包含完整的协作功能
 */
export function createCollaborativeDocumentPlugins() {
  return createDocumentPlugins({
    enableCollaboration: true,
    enableComments: true,
    enableSuggestions: true,
    enableTable: true,
    enableImage: true,
    enableMedia: true,
    enableMath: true,
    enableCodeBlock: true,
    enableDrawing: true,
    enableMentions: true,
    enableEmoji: true,
    enableToc: true,
    enableDragDrop: true,
  });
}