/**
 * 知识图谱核心类型定义
 */

// 基础标识符类型
export type NodeId = string;
export type RelationId = string;
export type DataSourceId = string;

// 节点类型
export interface GraphNode {
  /** 节点唯一标识 */
  id: NodeId;
  /** 节点标识文字 */
  label: string;
  /** 节点描述 */
  description?: string;
  /** 所属数据源 */
  dataSourceId: DataSourceId;
  /** 节点类型 */
  type: string;
  /** 节点元数据 */
  metadata?: Record<string, any>;
  /** 节点位置信息（用于布局） */
  position?: {
    x: number;
    y: number;
  };
  /** 节点样式配置 */
  style?: {
    color?: string;
    size?: number;
    shape?: 'circle' | 'rect' | 'diamond';
  };
}

// 关系类型
export interface GraphRelation {
  /** 关系唯一标识 */
  id: RelationId;
  /** 关系名称 */
  name: string;
  /** 源节点ID */
  sourceId: NodeId;
  /** 目标节点ID */
  targetId: NodeId;
  /** 关系类型 */
  type: string;
  /** 关系描述 */
  description?: string;
  /** 关系元数据 */
  metadata?: Record<string, any>;
  /** 关系样式配置 */
  style?: {
    color?: string;
    width?: number;
    dashArray?: string;
  };
}

// 数据源类型
export interface DataSource {
  /** 数据源唯一标识 */
  id: DataSourceId;
  /** 数据源名称 */
  name: string;
  /** 数据源描述 */
  description?: string;
  /** 数据源颜色 */
  color?: string;
  /** 是否可见 */
  visible?: boolean;
  /** 是否展开 */
  expanded?: boolean;
  /** 显示数量限制 */
  displayLimit?: number;
}

// 图谱数据结构
export interface GraphData {
  /** 节点列表 */
  nodes: GraphNode[];
  /** 关系列表 */
  relations: GraphRelation[];
  /** 数据源列表 */
  dataSources: DataSource[];
}

// 布局配置
export interface LayoutConfig {
  /** 布局方向 */
  direction: 'horizontal' | 'vertical';
  /** 节点间距 */
  nodeSpacing: {
    horizontal: number;
    vertical: number;
  };
  /** 层级间距 */
  levelSpacing: number;
  /** 分组间距 */
  groupSpacing: number;
  /** 是否启用力导向布局 */
  enableForceLayout?: boolean;
}

// 视图配置
export interface ViewConfig {
  /** 中心节点ID */
  centerNodeId?: NodeId;
  /** 显示层级深度 */
  depth?: number;
  /** 是否显示分组框 */
  showGroups?: boolean;
  /** 是否显示关系标签 */
  showRelationLabels?: boolean;
  /** 缩放级别 */
  zoom?: number;
  /** 视图中心点 */
  center?: {
    x: number;
    y: number;
  };
}

// 交互事件类型
export interface GraphEvents {
  /** 节点点击事件 */
  onNodeClick?: (node: GraphNode, event: MouseEvent) => void;
  /** 节点双击事件 */
  onNodeDoubleClick?: (node: GraphNode, event: MouseEvent) => void;
  /** 关系点击事件 */
  onRelationClick?: (relation: GraphRelation, event: MouseEvent) => void;
  /** 背景点击事件 */
  onBackgroundClick?: (event: MouseEvent) => void;
  /** 节点悬停事件 */
  onNodeHover?: (node: GraphNode | null, event: MouseEvent) => void;
  /** 分组展开/折叠事件 */
  onGroupToggle?: (dataSource: DataSource, expanded: boolean) => void;
}

// 图谱组件属性
export interface GraphProps {
  /** 图谱数据 */
  data: GraphData;
  /** 布局配置 */
  layout?: Partial<LayoutConfig>;
  /** 视图配置 */
  view?: Partial<ViewConfig>;
  /** 事件处理器 */
  events?: GraphEvents;
  /** 容器宽度 */
  width?: number;
  /** 容器高度 */
  height?: number;
  /** 是否启用缩放 */
  enableZoom?: boolean;
  /** 是否启用拖拽 */
  enableDrag?: boolean;
}

// 布局计算结果
export interface LayoutResult {
  /** 计算后的节点位置 */
  nodes: (GraphNode & { position: { x: number; y: number } })[];
  /** 计算后的关系路径 */
  relations: (GraphRelation & { path: string })[];
  /** 分组边界框 */
  groups: Array<{
    dataSourceId: DataSourceId;
    bounds: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
  }>;
  /** 整体边界框 */
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

// 过滤器类型
export interface GraphFilter {
  /** 节点类型过滤 */
  nodeTypes?: string[];
  /** 关系类型过滤 */
  relationTypes?: string[];
  /** 数据源过滤 */
  dataSources?: DataSourceId[];
  /** 自定义过滤函数 */
  customNodeFilter?: (node: GraphNode) => boolean;
  customRelationFilter?: (relation: GraphRelation) => boolean;
}

// 搜索配置
export interface SearchConfig {
  /** 搜索关键词 */
  keyword: string;
  /** 搜索字段 */
  fields?: ('label' | 'description' | 'type')[];
  /** 是否高亮匹配结果 */
  highlight?: boolean;
  /** 是否区分大小写 */
  caseSensitive?: boolean;
}

// 导出配置
export interface ExportConfig {
  /** 导出格式 */
  format: 'svg' | 'png' | 'json';
  /** 导出质量（仅PNG） */
  quality?: number;
  /** 是否包含样式 */
  includeStyles?: boolean;
  /** 背景色 */
  backgroundColor?: string;
}