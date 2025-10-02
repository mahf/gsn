// Core types migrated from @gsnjs/core

/**
 * 基础标识符类型
 */
export type NodeId = string;
export type RelationId = string;
export type DataSourceId = string;

/**
 * 图谱节点
 */
export interface GraphNode {
  id: NodeId;
  label: string;
  type: string;
  dataSourceId: DataSourceId;
  properties?: Record<string, any>;
  position?: {
    x: number;
    y: number;
  };
  style?: {
    color?: string;
    size?: number;
    shape?: 'circle' | 'square' | 'diamond' | 'triangle';
    icon?: string;
    image?: string;
  };
  metadata?: {
    createdAt?: Date;
    updatedAt?: Date;
    tags?: string[];
    description?: string;
    [key: string]: any;
  };
}

/**
 * 图谱关系
 */
export interface GraphRelation {
  id: RelationId;
  sourceId: NodeId;
  targetId: NodeId;
  type: string;
  label?: string;
  dataSourceId: DataSourceId;
  properties?: Record<string, any>;
  style?: {
    color?: string;
    width?: number;
    style?: 'solid' | 'dashed' | 'dotted';
    arrow?: boolean;
  };
  metadata?: {
    createdAt?: Date;
    updatedAt?: Date;
    weight?: number;
    confidence?: number;
    [key: string]: any;
  };
}

/**
 * 数据源
 */
export interface DataSource {
  id: DataSourceId;
  name: string;
  type: string;
  description?: string;
  config?: Record<string, any>;
  metadata?: {
    createdAt?: Date;
    updatedAt?: Date;
    version?: string;
    [key: string]: any;
  };
}

/**
 * 图谱数据
 */
export interface GraphData {
  nodes: GraphNode[];
  relations: GraphRelation[];
  dataSources: DataSource[];
}

/**
 * 布局配置
 */
export interface LayoutConfig {
  algorithm: 'force' | 'hierarchical' | 'circular' | 'grid' | 'radial';
  iterations?: number;
  nodeSpacing?: number;
  levelSpacing?: number;
  edgeLength?: number;
  repulsion?: number;
  attraction?: number;
  damping?: number;
  gravity?: number;
  centerForce?: number;
  preventOverlap?: boolean;
  clusterByDataSource?: boolean;
  clusterByType?: boolean;
}

/**
 * 视图配置
 */
export interface ViewConfig {
  zoom: number;
  center: { x: number; y: number };
  rotation: number;
  showLabels: boolean;
  showRelationLabels: boolean;
  nodeSize: number;
  relationWidth: number;
  labelSize: number;
  theme: 'light' | 'dark';
  backgroundColor: string;
  gridVisible: boolean;
  minimapVisible: boolean;
}

/**
 * 图谱事件
 */
export interface GraphEvents {
  onNodeClick?: (node: GraphNode, event: MouseEvent) => void;
  onNodeDoubleClick?: (node: GraphNode, event: MouseEvent) => void;
  onNodeHover?: (node: GraphNode | null, event: MouseEvent) => void;
  onRelationClick?: (relation: GraphRelation, event: MouseEvent) => void;
  onRelationHover?: (relation: GraphRelation | null, event: MouseEvent) => void;
  onCanvasClick?: (event: MouseEvent) => void;
  onViewChange?: (config: ViewConfig) => void;
  onSelectionChange?: (selectedNodes: NodeId[], selectedRelations: RelationId[]) => void;
}

/**
 * 图谱属性
 */
export interface GraphProps extends GraphEvents {
  data: GraphData;
  layoutConfig?: Partial<LayoutConfig>;
  viewConfig?: Partial<ViewConfig>;
  width?: number;
  height?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * 布局结果
 */
export interface LayoutResult {
  nodes: Array<{
    id: NodeId;
    x: number;
    y: number;
    level?: number;
    cluster?: string;
  }>;
  relations: Array<{
    id: RelationId;
    sourceId: NodeId;
    targetId: NodeId;
    points?: Array<{ x: number; y: number }>;
  }>;
  bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  clusters?: Array<{
    id: string;
    nodes: NodeId[];
    bounds: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
  }>;
}

/**
 * 图谱过滤器
 */
export interface GraphFilter {
  nodeTypes?: string[];
  relationTypes?: string[];
  dataSources?: DataSourceId[];
  properties?: Record<string, any>;
  dateRange?: {
    start: Date;
    end: Date;
  };
  customFilter?: (node: GraphNode) => boolean;
}

/**
 * 搜索配置
 */
export interface SearchConfig {
  keyword: string;
  fields: Array<'label' | 'type' | 'properties'>;
  caseSensitive: boolean;
  exactMatch: boolean;
  includeRelations: boolean;
}

/**
 * 导出配置
 */
export interface ExportConfig {
  format: 'svg' | 'png' | 'json' | 'csv' | 'dot' | 'mermaid';
  width?: number;
  height?: number;
  backgroundColor?: string;
  includeMetadata?: boolean;
}

// Legacy type aliases for backward compatibility
export type CoreGraphNode = GraphNode;
export type CoreGraphRelation = GraphRelation;