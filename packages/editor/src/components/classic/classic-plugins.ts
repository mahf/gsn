'use client';

// 导入基础插件
import { createBasicElementsPlugin } from '../../plugins/basic-elements';
import { createBasicMarksPlugin } from '../../plugins/basic-marks';
import { createListPlugin } from '../../plugins/list';
import { createLinkPlugin } from '../../plugins/link';
import { createTablePlugin } from '../../plugins/table';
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

/**
 * 创建经典编辑器插件配置
 * 包含传统富文本编辑器的核心功能
 */
export function createClassicPlugins() {
  return [
    // 核心插件
    createNodeIdPlugin(),
    createNormalizeTypesPlugin(),
    
    // 基础元素和标记
    createBasicElementsPlugin(),
    createBasicMarksPlugin(),
    
    // 列表功能
    createListPlugin(),
    
    // 链接功能
    createLinkPlugin(),
    
    // 表格功能
    createTablePlugin(),
    
    // 对齐功能
    createAlignmentPlugin(),
    
    // 缩进功能
    createIndentPlugin(),
    
    // 行高功能
    createLineHeightPlugin(),
    
    // 字体功能
    createFontPlugin(),
    
    // 颜色功能
    createColorPlugin(),
    
    // 高亮功能
    createHighlightPlugin(),
    
    // 自动格式化
    createAutoformatPlugin(),
    
    // 键盘行为
    createExitBreakPlugin(),
    createSoftBreakPlugin(),
    createResetNodePlugin(),
    createSelectOnBackspacePlugin(),
    
    // 尾随块
    createTrailingBlockPlugin(),
    
    // 删除插件
    createDeletePlugins(),
    
    // 序列化插件
    createDeserializersPlugin(),
    createSerializersPlugin(),
  ];
}

/**
 * 经典编辑器插件配置选项
 */
export interface ClassicPluginOptions {
  /** 是否启用表格功能 */
  enableTable?: boolean;
  /** 是否启用链接功能 */
  enableLink?: boolean;
  /** 是否启用列表功能 */
  enableList?: boolean;
  /** 是否启用对齐功能 */
  enableAlignment?: boolean;
  /** 是否启用字体功能 */
  enableFont?: boolean;
  /** 是否启用颜色功能 */
  enableColor?: boolean;
  /** 是否启用高亮功能 */
  enableHighlight?: boolean;
  /** 是否启用自动格式化 */
  enableAutoformat?: boolean;
}

/**
 * 创建可配置的经典编辑器插件
 */
export function createConfigurableClassicPlugins(options: ClassicPluginOptions = {}) {
  const {
    enableTable = true,
    enableLink = true,
    enableList = true,
    enableAlignment = true,
    enableFont = true,
    enableColor = true,
    enableHighlight = true,
    enableAutoformat = true,
  } = options;

  const plugins = [
    // 核心插件（必需）
    createNodeIdPlugin(),
    createNormalizeTypesPlugin(),
    createBasicElementsPlugin(),
    createBasicMarksPlugin(),
  ];

  // 可选插件
  if (enableList) {
    plugins.push(createListPlugin());
  }
  
  if (enableLink) {
    plugins.push(createLinkPlugin());
  }
  
  if (enableTable) {
    plugins.push(createTablePlugin());
  }
  
  if (enableAlignment) {
    plugins.push(createAlignmentPlugin());
  }
  
  plugins.push(createIndentPlugin(), createLineHeightPlugin());
  
  if (enableFont) {
    plugins.push(createFontPlugin());
  }
  
  if (enableColor) {
    plugins.push(createColorPlugin());
  }
  
  if (enableHighlight) {
    plugins.push(createHighlightPlugin());
  }
  
  if (enableAutoformat) {
    plugins.push(createAutoformatPlugin());
  }

  // 键盘行为和其他插件
  plugins.push(
    createExitBreakPlugin(),
    createSoftBreakPlugin(),
    createResetNodePlugin(),
    createSelectOnBackspacePlugin(),
    createTrailingBlockPlugin(),
    createDeletePlugins(),
    createDeserializersPlugin(),
    createSerializersPlugin()
  );

  return plugins;
}