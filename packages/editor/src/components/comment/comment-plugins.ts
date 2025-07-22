'use client';

// 导入基础插件
import { createBasicElementsPlugin } from '../../plugins/basic-elements';
import { createBasicMarksPlugin } from '../../plugins/basic-marks';
import { createLinkPlugin } from '../../plugins/link';
import { createMentionPlugin } from '../../plugins/mention';
import { createEmojiPlugin } from '../../plugins/emoji';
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
import { createLengthPlugin } from '../../plugins/length';

/**
 * 评论编辑器插件配置选项
 */
export interface CommentPluginOptions {
  /** 是否启用提及功能 */
  enableMentions?: boolean;
  /** 是否启用表情功能 */
  enableEmoji?: boolean;
  /** 最大字符长度 */
  maxLength?: number;
  /** 是否启用链接功能 */
  enableLink?: boolean;
  /** 是否启用自动格式化 */
  enableAutoformat?: boolean;
}

/**
 * 创建评论编辑器插件配置
 * 专为评论场景优化的轻量级插件集合
 */
export function createCommentPlugins(options: CommentPluginOptions = {}) {
  const {
    enableMentions = true,
    enableEmoji = true,
    maxLength = 1000,
    enableLink = true,
    enableAutoformat = true,
  } = options;

  const plugins = [
    // 核心插件
    createNodeIdPlugin(),
    createNormalizeTypesPlugin(),
    
    // 基础元素和标记（简化版）
    createBasicElementsPlugin({
      // 评论编辑器只需要段落
      enableHeadings: false,
      enableBlockquote: false,
      enableCodeBlock: false,
    }),
    createBasicMarksPlugin({
      // 评论编辑器支持基础格式
      enableBold: true,
      enableItalic: true,
      enableUnderline: false,
      enableStrikethrough: false,
      enableCode: true,
      enableSubscript: false,
      enableSuperscript: false,
    }),
  ];

  // 可选功能插件
  if (enableLink) {
    plugins.push(createLinkPlugin({
      // 评论中的链接配置
      allowedSchemes: ['http', 'https', 'mailto'],
      openInNewTab: true,
    }));
  }

  if (enableMentions) {
    plugins.push(createMentionPlugin({
      // 提及配置
      trigger: '@',
      searchUsers: async (query: string) => {
        // 这里应该调用实际的用户搜索API
        return [];
      },
    }));
  }

  if (enableEmoji) {
    plugins.push(createEmojiPlugin({
      // 表情配置
      enableShortcuts: true,
      enablePicker: true,
    }));
  }

  if (maxLength > 0) {
    plugins.push(createLengthPlugin({
      maxLength,
      showWarning: true,
      warningThreshold: 0.9, // 90%时显示警告
    }));
  }

  if (enableAutoformat) {
    plugins.push(createAutoformatPlugin({
      // 评论的自动格式化规则
      rules: [
        // 基础格式化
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
      ],
    }));
  }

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
      ],
    }),
    createSoftBreakPlugin({
      rules: [
        { hotkey: 'shift+enter' },
        {
          hotkey: 'enter',
          query: {
            allow: ['paragraph'],
          },
        },
      ],
    }),
    createResetNodePlugin({
      rules: [
        {
          types: ['paragraph'],
          defaultType: 'paragraph',
          hotkey: 'Enter',
          predicate: () => true,
        },
      ],
    }),
    createSelectOnBackspacePlugin(),
    createTrailingBlockPlugin({
      type: 'paragraph',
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
 * 创建简化的评论编辑器插件
 * 最小化的插件集合，适用于简单评论场景
 */
export function createSimpleCommentPlugins() {
  return [
    // 核心插件
    createNodeIdPlugin(),
    createNormalizeTypesPlugin(),
    
    // 最基础的元素和标记
    createBasicElementsPlugin({
      enableHeadings: false,
      enableBlockquote: false,
      enableCodeBlock: false,
    }),
    createBasicMarksPlugin({
      enableBold: true,
      enableItalic: true,
      enableUnderline: false,
      enableStrikethrough: false,
      enableCode: false,
      enableSubscript: false,
      enableSuperscript: false,
    }),
    
    // 基础键盘行为
    createSoftBreakPlugin(),
    createTrailingBlockPlugin(),
    
    // 序列化
    createSerializersPlugin(),
  ];
}

/**
 * 创建富文本评论编辑器插件
 * 包含更多功能的评论编辑器
 */
export function createRichCommentPlugins() {
  return createCommentPlugins({
    enableMentions: true,
    enableEmoji: true,
    enableLink: true,
    enableAutoformat: true,
    maxLength: 2000,
  });
}