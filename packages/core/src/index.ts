// 注意：图谱相关功能已迁移到 @gsnjs/graph 库
// 此库现在只保留核心基础设施

// 通用工具库重导出
export { default as clsx } from 'clsx';
export * as lodash from 'lodash';
export { nanoid } from 'nanoid';
export * as zod from 'zod';
export * as dateFns from 'date-fns';

// 版本信息
export const VERSION = '1.0.0';

// 默认配置
export const DEFAULT_LAYOUT_CONFIG = {
  nodeSpacing: { x: 200, y: 100 },
  groupSpacing: { x: 50, y: 50 },
  groupPadding: { top: 40, right: 20, bottom: 20, left: 20 },
  direction: 'horizontal' as const,
  enableGrouping: true,
  enableAnimation: true
};

export const DEFAULT_VIEW_CONFIG = {
  centerNodeId: null,
  expandedDataSources: new Set(),
  collapsedDataSources: new Set(),
  visibleLayers: 3,
  showRelationLabels: true,
  showNodeDescriptions: true,
  enableGrouping: true,
  enableAnimation: true
};

// 工厂函数已迁移到 @gsnjs/graph 库
