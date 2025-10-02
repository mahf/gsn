import React from 'react';
import {
  GraphData,
  GraphNode as CoreGraphNode,
  GraphRelation as CoreGraphRelation,
  DataSource,
  NodeId,
  RelationId,
  DataSourceId,
  LayoutResult,
  ViewConfig,
  GraphFilter,
  SearchConfig
} from './core';

// Re-export core types for external use
export {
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
  GraphFilter,
  SearchConfig,
  ExportConfig
} from './core';

/**
 * 基础样式接口
 */
export interface BaseStyle {
  className?: string;
  style?: React.CSSProperties;
}

/**
 * 节点渲染属性
 */
export interface NodeRenderProps extends BaseStyle {
  node: CoreGraphNode;
  position: { x: number; y: number };
  isSelected?: boolean;
  isHovered?: boolean;
  isDragging?: boolean;
  scale?: number;
  onClick?: (node: CoreGraphNode, event: React.MouseEvent) => void;
  onDoubleClick?: (node: CoreGraphNode, event: React.MouseEvent) => void;
  onMouseEnter?: (node: CoreGraphNode, event: React.MouseEvent) => void;
  onMouseLeave?: (node: CoreGraphNode, event: React.MouseEvent) => void;
  onMouseDown?: (node: CoreGraphNode, event: React.MouseEvent) => void;
  onContextMenu?: (node: CoreGraphNode, event: React.MouseEvent) => void;
}

/**
 * 关系渲染属性
 */
export interface RelationRenderProps extends BaseStyle {
  relation: CoreGraphRelation;
  sourcePosition: { x: number; y: number };
  targetPosition: { x: number; y: number };
  path: string;
  isSelected?: boolean;
  isHovered?: boolean;
  scale?: number;
  onClick?: (relation: CoreGraphRelation, event: React.MouseEvent) => void;
  onDoubleClick?: (relation: CoreGraphRelation, event: React.MouseEvent) => void;
  onMouseEnter?: (relation: CoreGraphRelation, event: React.MouseEvent) => void;
  onMouseLeave?: (relation: CoreGraphRelation, event: React.MouseEvent) => void;
  onContextMenu?: (relation: CoreGraphRelation, event: React.MouseEvent) => void;
}

/**
 * 分组渲染属性
 */
export interface GroupRenderProps extends BaseStyle {
  dataSource: DataSource;
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  nodes: CoreGraphNode[];
  isExpanded?: boolean;
  isCollapsed?: boolean;
  scale?: number;
  onToggleExpansion?: (dataSourceId: DataSourceId) => void;
  onClick?: (dataSource: DataSource, event: React.MouseEvent) => void;
  onContextMenu?: (dataSource: DataSource, event: React.MouseEvent) => void;
}

/**
 * 画布事件处理器
 */
export interface CanvasEventHandlers {
  onNodeClick?: (node: CoreGraphNode, event: React.MouseEvent) => void;
  onNodeDoubleClick?: (node: CoreGraphNode, event: React.MouseEvent) => void;
  onNodeMouseEnter?: (node: CoreGraphNode, event: React.MouseEvent) => void;
  onNodeMouseLeave?: (node: CoreGraphNode, event: React.MouseEvent) => void;
  onNodeMouseDown?: (node: CoreGraphNode, event: React.MouseEvent) => void;
  onNodeDragStart?: (node: CoreGraphNode, event: React.MouseEvent) => void;
  onNodeDrag?: (node: CoreGraphNode, position: { x: number; y: number }) => void;
  onNodeDragEnd?: (node: CoreGraphNode, position: { x: number; y: number }) => void;
  onNodeContextMenu?: (node: CoreGraphNode, event: React.MouseEvent) => void;
  
  onRelationClick?: (relation: CoreGraphRelation, event: React.MouseEvent) => void;
  onRelationDoubleClick?: (relation: CoreGraphRelation, event: React.MouseEvent) => void;
  onRelationMouseEnter?: (relation: CoreGraphRelation, event: React.MouseEvent) => void;
  onRelationMouseLeave?: (relation: CoreGraphRelation, event: React.MouseEvent) => void;
  onRelationContextMenu?: (relation: CoreGraphRelation, event: React.MouseEvent) => void;
  
  onGroupClick?: (dataSource: DataSource, event: React.MouseEvent) => void;
  onGroupToggle?: (dataSourceId: DataSourceId) => void;
  onGroupContextMenu?: (dataSource: DataSource, event: React.MouseEvent) => void;
  
  onCanvasClick?: (event: React.MouseEvent) => void;
  onCanvasDoubleClick?: (event: React.MouseEvent) => void;
  onCanvasMouseDown?: (event: React.MouseEvent) => void;
  onCanvasMouseMove?: (event: React.MouseEvent) => void;
  onCanvasMouseUp?: (event: React.MouseEvent) => void;
  onCanvasContextMenu?: (event: React.MouseEvent) => void;
  onCanvasWheel?: (event: React.WheelEvent) => void;
}

/**
 * 图谱查看器属性
 */
export interface GraphViewerProps extends BaseStyle, CanvasEventHandlers {
  data: GraphData;
  layoutResult?: LayoutResult | null;
  viewConfig?: Partial<ViewConfig>;
  selectedNodes?: Set<NodeId>;
  hoveredNode?: NodeId | null;
  zoomLevel?: number;
  panOffset?: { x: number; y: number };
  
  // 自定义渲染器
  nodeRenderer?: React.ComponentType<NodeRenderProps>;
  relationRenderer?: React.ComponentType<RelationRenderProps>;
  groupRenderer?: React.ComponentType<GroupRenderProps>;
  
  // 控制选项
  enableZoom?: boolean;
  enablePan?: boolean;
  enableSelection?: boolean;
  enableDrag?: boolean;
  enableAnimation?: boolean;
  
  // 样式配置
  theme?: 'light' | 'dark' | 'auto';
  colorScheme?: Record<DataSourceId, string>;
  
  // 性能选项
  virtualizeNodes?: boolean;
  maxVisibleNodes?: number;
  
  // 调试选项
  showDebugInfo?: boolean;
  showBounds?: boolean;
}

/**
 * 工具栏属性
 */
export interface GraphToolbarProps extends BaseStyle {
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onZoomReset?: () => void;
  onFitToScreen?: () => void;
  onToggleFullscreen?: () => void;
  onExport?: (format: 'svg' | 'png' | 'json') => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  zoomLevel?: number;
  enableExport?: boolean;
  enableHistory?: boolean;
}

/**
 * 小地图属性
 */
export interface GraphMinimapProps extends BaseStyle {
  data: GraphData;
  layoutResult?: LayoutResult | null;
  viewportBounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  onViewportChange?: (bounds: { x: number; y: number; width: number; height: number }) => void;
  width?: number;
  height?: number;
}

/**
 * 搜索组件属性
 */
export interface GraphSearchProps extends BaseStyle {
  searchConfig: SearchConfig;
  searchResults: {
    nodes: CoreGraphNode[];
    relations: CoreGraphRelation[];
  };
  isSearching?: boolean;
  onSearch?: (config: Partial<SearchConfig>) => void;
  onClearSearch?: () => void;
  onResultClick?: (item: CoreGraphNode | CoreGraphRelation) => void;
  placeholder?: string;
  showAdvanced?: boolean;
}

/**
 * 过滤器属性
 */
export interface GraphFilterProps extends BaseStyle {
  data: GraphData;
  filter: GraphFilter;
  onFilterChange?: (filter: Partial<GraphFilter>) => void;
  onClearFilter?: () => void;
  showNodeTypes?: boolean;
  showRelationTypes?: boolean;
  showDataSources?: boolean;
  showIsolatedNodes?: boolean;
}

/**
 * 图例属性
 */
export interface GraphLegendProps extends BaseStyle {
  data: GraphData;
  colorScheme?: Record<DataSourceId, string>;
  nodeTypeColors?: Record<string, string>;
  showDataSources?: boolean;
  showNodeTypes?: boolean;
  showRelationTypes?: boolean;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

/**
 * 编辑器属性
 */
export interface GraphEditorProps extends GraphViewerProps {
  onAddNode?: (node: Omit<CoreGraphNode, 'id'>) => void;
  onUpdateNode?: (id: NodeId, updates: Partial<CoreGraphNode>) => void;
  onRemoveNode?: (id: NodeId) => void;
  onAddRelation?: (relation: Omit<CoreGraphRelation, 'id'>) => void;
  onUpdateRelation?: (id: RelationId, updates: Partial<CoreGraphRelation>) => void;
  onRemoveRelation?: (id: RelationId) => void;
  onAddDataSource?: (dataSource: Omit<DataSource, 'id'>) => void;
  onUpdateDataSource?: (id: DataSourceId, updates: Partial<DataSource>) => void;
  onRemoveDataSource?: (id: DataSourceId) => void;
  
  enableNodeCreation?: boolean;
  enableNodeEditing?: boolean;
  enableNodeDeletion?: boolean;
  enableRelationCreation?: boolean;
  enableRelationEditing?: boolean;
  enableRelationDeletion?: boolean;
  enableDataSourceManagement?: boolean;
  
  mode?: 'view' | 'edit' | 'create';
}

/**
 * 探索器属性
 */
export interface GraphExplorerProps extends BaseStyle {
  data: GraphData;
  centerNodeId?: NodeId | null;
  maxDepth?: number;
  onCenterNodeChange?: (nodeId: NodeId | null) => void;
  onNodeExpand?: (nodeId: NodeId) => void;
  onNodeCollapse?: (nodeId: NodeId) => void;
  expandedNodes?: Set<NodeId>;
  showUpstream?: boolean;
  showDownstream?: boolean;
}

/**
 * 工具提示属性
 */
export interface GraphTooltipProps extends BaseStyle {
  target: CoreGraphNode | CoreGraphRelation | DataSource | null;
  position: { x: number; y: number };
  visible: boolean;
  content?: React.ReactNode;
  customRenderer?: (target: CoreGraphNode | CoreGraphRelation | DataSource) => React.ReactNode;
  delay?: number;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'auto';
}

/**
 * 上下文菜单属性
 */
export interface GraphContextMenuProps extends BaseStyle {
  target: CoreGraphNode | CoreGraphRelation | DataSource | null;
  position: { x: number; y: number };
  visible: boolean;
  onClose: () => void;
  menuItems?: ContextMenuItem[];
}

/**
 * 上下文菜单项
 */
export interface ContextMenuItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  divider?: boolean;
  children?: ContextMenuItem[];
  onClick?: (target: CoreGraphNode | CoreGraphRelation | DataSource) => void;
}

/**
 * 主题配置
 */
export interface GraphTheme {
  colors: {
    background: string;
    foreground: string;
    primary: string;
    secondary: string;
    accent: string;
    muted: string;
    border: string;
    
    node: {
      background: string;
      border: string;
      text: string;
      selected: string;
      hovered: string;
    };
    
    relation: {
      stroke: string;
      text: string;
      selected: string;
      hovered: string;
    };
    
    group: {
      background: string;
      border: string;
      header: string;
      text: string;
    };
  };
  
  typography: {
    fontFamily: string;
    fontSize: {
      xs: string;
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
    fontWeight: {
      normal: number;
      medium: number;
      bold: number;
    };
  };
  
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
  };
  
  shadows: {
    sm: string;
    md: string;
    lg: string;
  };
}

/**
 * 动画配置
 */
export interface AnimationConfig {
  duration: number;
  easing: string;
  enableNodeAnimation: boolean;
  enableRelationAnimation: boolean;
  enableGroupAnimation: boolean;
  enableLayoutAnimation: boolean;
}

/**
 * 性能配置
 */
export interface PerformanceConfig {
  enableVirtualization: boolean;
  maxVisibleNodes: number;
  maxVisibleRelations: number;
  debounceDelay: number;
  throttleDelay: number;
  enableWebGL: boolean;
  enableOffscreenCanvas: boolean;
}

/**
 * 可访问性配置
 */
export interface AccessibilityConfig {
  enableKeyboardNavigation: boolean;
  enableScreenReader: boolean;
  enableHighContrast: boolean;
  enableReducedMotion: boolean;
  focusIndicatorStyle: React.CSSProperties;
}

/**
 * 图谱配置
 */
export interface GraphConfig {
  theme: GraphTheme;
  animation: AnimationConfig;
  performance: PerformanceConfig;
  accessibility: AccessibilityConfig;
}