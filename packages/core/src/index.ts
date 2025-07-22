// 类型定义
export * from './types';

// 数据模型
export * from './models';

// 布局引擎
export * from './layout';

// React Hooks
export * from './hooks';

// 工具函数
export * from './utils';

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

// 快速创建实例的工厂函数
export function createGraphModel(initialData?: import('./types').GraphData) {
  return new (require('./models').GraphModel)(initialData);
}

export function createLayoutEngine(config?: Partial<import('./types').LayoutConfig>) {
  const engine = new (require('./layout').GraphLayoutEngine)();
  if (config) {
    engine.updateConfig(config);
  }
  return engine;
}
