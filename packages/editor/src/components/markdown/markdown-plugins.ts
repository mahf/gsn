import {
  // 基础插件
  createBasicElementsPlugin,
  createBasicMarksPlugin,
  createBlockquotePlugin,
  createCodeBlockPlugin,
  createHeadingPlugin,
  createHorizontalRulePlugin,
  createLinkPlugin,
  createListPlugin,
  createParagraphPlugin,
  createImagePlugin,
  createTablePlugin,
  
  // 行为插件
  createAutoformatPlugin,
  createExitBreakPlugin,
  createNodeIdPlugin,
  createNormalizeTypesPlugin,
  createResetNodePlugin,
  createSelectOnBackspacePlugin,
  createSoftBreakPlugin,
  createTabbablePlugin,
  createTrailingBlockPlugin,
  
  // 序列化插件
  createDeserializeDocxPlugin,
  createDeserializeHtmlPlugin,
  createDeserializeMdPlugin,
  createJuicePlugin,
  
  // 高级功能插件
  createDndPlugin,
  createEmojiPlugin,
  createMentionPlugin,
  createKbdPlugin,
  createHighlightPlugin,
  createSubscriptPlugin,
  createSuperscriptPlugin,
  createStrikethroughPlugin,
  
  // 数学和图表插件
  createMathPlugin,
  createMermaidPlugin,
  
  // 工具插件
  createIndentPlugin,
  createIndentListPlugin,
  createLineHeightPlugin,
  createAlignPlugin,
  createFontColorPlugin,
  createFontBackgroundColorPlugin,
  createFontSizePlugin,
  createFontFamilyPlugin,
  
  type PlatePlugin,
} from '@udecode/plate-common';

/**
 * Markdown插件选项接口
 */
export interface MarkdownPluginOptions {
  /** 启用基础元素 */
  enableBasicElements?: boolean;
  /** 启用基础标记 */
  enableBasicMarks?: boolean;
  /** 启用标题 */
  enableHeadings?: boolean;
  /** 启用列表 */
  enableLists?: boolean;
  /** 启用引用 */
  enableBlockquotes?: boolean;
  /** 启用代码块 */
  enableCodeBlocks?: boolean;
  /** 启用链接 */
  enableLinks?: boolean;
  /** 启用图片 */
  enableImages?: boolean;
  /** 启用表格 */
  enableTables?: boolean;
  /** 启用水平线 */
  enableHorizontalRules?: boolean;
  /** 启用删除线 */
  enableStrikethrough?: boolean;
  /** 启用高亮 */
  enableHighlight?: boolean;
  /** 启用上标下标 */
  enableScripts?: boolean;
  /** 启用键盘按键 */
  enableKbd?: boolean;
  /** 启用数学公式 */
  enableMath?: boolean;
  /** 启用Mermaid图表 */
  enableMermaid?: boolean;
  /** 启用表情符号 */
  enableEmoji?: boolean;
  /** 启用提及功能 */
  enableMentions?: boolean;
  /** 启用拖拽功能 */
  enableDragAndDrop?: boolean;
  /** 启用自动格式化 */
  enableAutoformat?: boolean;
  /** 启用Markdown反序列化 */
  enableMarkdownDeserialization?: boolean;
  /** 启用HTML反序列化 */
  enableHtmlDeserialization?: boolean;
  /** 启用DOCX反序列化 */
  enableDocxDeserialization?: boolean;
  /** 启用缩进功能 */
  enableIndent?: boolean;
  /** 启用对齐功能 */
  enableAlignment?: boolean;
  /** 启用字体样式 */
  enableFontStyling?: boolean;
}

/**
 * 创建Markdown编辑器插件
 * 可配置的Markdown编辑器插件集合
 */
export function createMarkdownPlugins(options: MarkdownPluginOptions = {}): PlatePlugin[] {
  const {
    enableBasicElements = true,
    enableBasicMarks = true,
    enableHeadings = true,
    enableLists = true,
    enableBlockquotes = true,
    enableCodeBlocks = true,
    enableLinks = true,
    enableImages = true,
    enableTables = true,
    enableHorizontalRules = true,
    enableStrikethrough = true,
    enableHighlight = false,
    enableScripts = false,
    enableKbd = false,
    enableMath = true,
    enableMermaid = false,
    enableEmoji = false,
    enableMentions = false,
    enableDragAndDrop = true,
    enableAutoformat = true,
    enableMarkdownDeserialization = true,
    enableHtmlDeserialization = true,
    enableDocxDeserialization = false,
    enableIndent = true,
    enableAlignment = false,
    enableFontStyling = false,
  } = options;

  const plugins: PlatePlugin[] = [];

  // 基础插件
  if (enableBasicElements) {
    plugins.push(createBasicElementsPlugin());
  }
  if (enableBasicMarks) {
    plugins.push(createBasicMarksPlugin());
  }
  
  // 段落插件（必需）
  plugins.push(createParagraphPlugin());
  
  // 结构化内容插件
  if (enableHeadings) {
    plugins.push(createHeadingPlugin());
  }
  if (enableLists) {
    plugins.push(createListPlugin());
  }
  if (enableBlockquotes) {
    plugins.push(createBlockquotePlugin());
  }
  if (enableCodeBlocks) {
    plugins.push(createCodeBlockPlugin());
  }
  if (enableHorizontalRules) {
    plugins.push(createHorizontalRulePlugin());
  }
  
  // 媒体插件
  if (enableLinks) {
    plugins.push(createLinkPlugin());
  }
  if (enableImages) {
    plugins.push(createImagePlugin());
  }
  if (enableTables) {
    plugins.push(createTablePlugin());
  }
  
  // 文本标记插件
  if (enableStrikethrough) {
    plugins.push(createStrikethroughPlugin());
  }
  if (enableHighlight) {
    plugins.push(createHighlightPlugin());
  }
  if (enableScripts) {
    plugins.push(
      createSubscriptPlugin(),
      createSuperscriptPlugin()
    );
  }
  if (enableKbd) {
    plugins.push(createKbdPlugin());
  }
  
  // 数学和图表插件
  if (enableMath) {
    plugins.push(createMathPlugin());
  }
  if (enableMermaid) {
    plugins.push(createMermaidPlugin());
  }
  
  // 交互功能插件
  if (enableEmoji) {
    plugins.push(createEmojiPlugin());
  }
  if (enableMentions) {
    plugins.push(createMentionPlugin());
  }
  if (enableDragAndDrop) {
    plugins.push(createDndPlugin());
  }
  
  // 格式化和布局插件
  if (enableIndent) {
    plugins.push(
      createIndentPlugin(),
      createIndentListPlugin()
    );
  }
  if (enableAlignment) {
    plugins.push(createAlignPlugin());
  }
  if (enableFontStyling) {
    plugins.push(
      createFontColorPlugin(),
      createFontBackgroundColorPlugin(),
      createFontSizePlugin(),
      createFontFamilyPlugin(),
      createLineHeightPlugin()
    );
  }
  
  // 行为插件
  if (enableAutoformat) {
    plugins.push(createAutoformatPlugin({
      rules: [
        // Markdown自动格式化规则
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
          type: 'blockquote',
          match: '> ',
        },
        {
          mode: 'block',
          type: 'hr',
          match: '---',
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
            allow: ['h1', 'h2', 'h3', 'blockquote'],
          },
          relative: true,
          level: 1,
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
    createSelectOnBackspacePlugin({
      allow: ['img', 'hr'],
    }),
    createResetNodePlugin({
      rules: [
        {
          types: ['blockquote', 'todo_li'],
          defaultType: 'p',
          hotkey: 'Enter',
          predicate: (editor) => {
            // 在空的引用或待办事项中按回车重置为段落
            return true;
          },
        },
      ],
    }),
    createTabbablePlugin(),
    createTrailingBlockPlugin({
      type: 'p',
    }),
    createNormalizeTypesPlugin({
      rules: [
        {
          path: [0],
          strictType: 'h1',
        },
      ],
    })
  );
  
  // 序列化插件
  if (enableMarkdownDeserialization) {
    plugins.push(createDeserializeMdPlugin());
  }
  if (enableHtmlDeserialization) {
    plugins.push(
      createDeserializeHtmlPlugin(),
      createJuicePlugin()
    );
  }
  if (enableDocxDeserialization) {
    plugins.push(createDeserializeDocxPlugin());
  }
  
  // 工具插件
  plugins.push(createNodeIdPlugin());
  
  return plugins;
}

/**
 * 创建简单Markdown编辑器插件
 * 仅包含核心Markdown功能的轻量级插件集合
 */
export function createSimpleMarkdownPlugins(): PlatePlugin[] {
  return createMarkdownPlugins({
    enableBasicElements: true,
    enableBasicMarks: true,
    enableHeadings: true,
    enableLists: true,
    enableBlockquotes: true,
    enableCodeBlocks: true,
    enableLinks: true,
    enableImages: true,
    enableHorizontalRules: true,
    enableStrikethrough: true,
    enableAutoformat: true,
    enableMarkdownDeserialization: true,
    enableDragAndDrop: false,
    enableTables: false,
    enableMath: false,
    enableMermaid: false,
    enableEmoji: false,
    enableMentions: false,
    enableHighlight: false,
    enableScripts: false,
    enableKbd: false,
    enableIndent: false,
    enableAlignment: false,
    enableFontStyling: false,
    enableHtmlDeserialization: false,
    enableDocxDeserialization: false,
  });
}

/**
 * 创建富功能Markdown编辑器插件
 * 包含所有可用功能的完整插件集合
 */
export function createRichMarkdownPlugins(): PlatePlugin[] {
  return createMarkdownPlugins({
    enableBasicElements: true,
    enableBasicMarks: true,
    enableHeadings: true,
    enableLists: true,
    enableBlockquotes: true,
    enableCodeBlocks: true,
    enableLinks: true,
    enableImages: true,
    enableTables: true,
    enableHorizontalRules: true,
    enableStrikethrough: true,
    enableHighlight: true,
    enableScripts: true,
    enableKbd: true,
    enableMath: true,
    enableMermaid: true,
    enableEmoji: true,
    enableMentions: true,
    enableDragAndDrop: true,
    enableAutoformat: true,
    enableMarkdownDeserialization: true,
    enableHtmlDeserialization: true,
    enableDocxDeserialization: true,
    enableIndent: true,
    enableAlignment: true,
    enableFontStyling: true,
  });
}

/**
 * 创建GitHub风格Markdown编辑器插件
 * 符合GitHub Flavored Markdown规范的插件集合
 */
export function createGitHubMarkdownPlugins(): PlatePlugin[] {
  return createMarkdownPlugins({
    enableBasicElements: true,
    enableBasicMarks: true,
    enableHeadings: true,
    enableLists: true,
    enableBlockquotes: true,
    enableCodeBlocks: true,
    enableLinks: true,
    enableImages: true,
    enableTables: true,
    enableHorizontalRules: true,
    enableStrikethrough: true,
    enableHighlight: false,
    enableScripts: false,
    enableKbd: false,
    enableMath: false,
    enableMermaid: true, // GitHub支持Mermaid
    enableEmoji: true,   // GitHub支持emoji
    enableMentions: true, // GitHub支持@mentions
    enableDragAndDrop: true,
    enableAutoformat: true,
    enableMarkdownDeserialization: true,
    enableHtmlDeserialization: true,
    enableDocxDeserialization: false,
    enableIndent: false,
    enableAlignment: false,
    enableFontStyling: false,
  });
}