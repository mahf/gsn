// Graph UI Library - Main Entry Point

// Core components
export { GraphViewer } from './components/GraphViewer';
export { GraphCanvas } from './components/GraphCanvas';
export { GraphNode } from './components/GraphNode';
export { GraphRelation } from './components/GraphRelation';
export { GraphGroup } from './components/GraphGroup';

// Control components
export { GraphToolbar } from './components/controls/GraphToolbar';
export { GraphMinimap } from './components/controls/GraphMinimap';
export { GraphSearch } from './components/controls/GraphSearch';
export { GraphFilter } from './components/controls/GraphFilter';
export { GraphLegend } from './components/controls/GraphLegend';

// Advanced components
export { GraphEditor } from './components/advanced/GraphEditor';
export { GraphExplorer } from './components/advanced/GraphExplorer';

// Utility components
export { GraphTooltip, useTooltip } from './components/utils/GraphTooltip';
export { 
  GraphContextMenu, 
  useContextMenu, 
  createMenuItem, 
  createSeparator 
} from './components/utils/GraphContextMenu';

// Hooks
export { useGraphTheme } from './hooks/useGraphTheme';
export { useGraphAnimation } from './hooks/useGraphAnimation';
export { useGraphPerformance, usePerformanceMonitor } from './hooks/useGraphPerformance';

// Core functionality (migrated from @gsnjs/core)
export {
  useGraphData,
  useGraphLayout,
  useGraphView,
  useGraphSearch,
  useGraphFilter,
  useGraphInteraction,
  useGraphHistory
} from './hooks';
export { GraphModel } from './models/GraphModel';
export { GraphLayoutEngine } from './layout/GraphLayoutEngine';
export {
  GraphValidator,
  GraphTransformer,
  GraphSearcher,
  GraphStatistics,
  ColorUtils,
  GraphExporter,
  debounce,
  throttle,
  deepClone
} from './utils';

// Types
export type {
  // Base types
  BaseStyle,
  NodeRenderProps,
  RelationRenderProps,
  GroupRenderProps,
  CanvasEventHandlers,
  
  // Component props
  GraphViewerProps,
  GraphToolbarProps,
  GraphMinimapProps,
  GraphSearchProps,
  GraphFilterProps,
  GraphLegendProps,
  GraphEditorProps,
  GraphExplorerProps,
  GraphTooltipProps,
  GraphContextMenuProps,
  
  // Configuration types
  GraphTheme,
  AnimationConfig,
  PerformanceConfig,
  AccessibilityConfig,
  GraphConfig,
  
  // Utility types
  ContextMenuItem,
  
  // Core types (migrated from @gsnjs/core)
  NodeId,
  RelationId,
  DataSourceId,
  GraphNode,
  GraphRelation,
  DataSource,
  GraphData,
  LayoutConfig,
  ViewConfig,
  GraphEvents,
  GraphProps,
  LayoutResult,
  GraphFilter as CoreGraphFilter,
  SearchConfig,
  ExportConfig
} from './types';

// Styles
export './styles/index.css';

// Version
export const version = '1.0.0';

// Default exports for convenience
export {
  GraphViewer as default,
  GraphEditor as Editor,
  GraphExplorer as Explorer
};