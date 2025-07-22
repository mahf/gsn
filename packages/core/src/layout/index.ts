import {
  GraphData,
  GraphNode,
  GraphRelation,
  LayoutConfig,
  LayoutResult,
  NodeId,
  DataSourceId
} from '../types';
import { GraphModel } from '../models';

/**
 * 默认布局配置
 */
const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  direction: 'horizontal',
  nodeSpacing: {
    horizontal: 150,
    vertical: 80
  },
  levelSpacing: 200,
  groupSpacing: 40,
  enableForceLayout: false
};

/**
 * 节点布局信息
 */
interface NodeLayout {
  node: GraphNode;
  level: number;
  groupIndex: number;
  indexInGroup: number;
  x: number;
  y: number;
}

/**
 * 分组布局信息
 */
interface GroupLayout {
  dataSourceId: DataSourceId;
  nodes: NodeLayout[];
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

/**
 * 知识图谱布局引擎
 */
export class GraphLayoutEngine {
  private config: LayoutConfig;
  private model: GraphModel;

  constructor(config: Partial<LayoutConfig> = {}) {
    this.config = { ...DEFAULT_LAYOUT_CONFIG, ...config };
    this.model = new GraphModel();
  }

  /**
   * 计算图谱布局
   */
  calculateLayout(data: GraphData): LayoutResult {
    this.model.setData(data);

    // 1. 计算层级结构
    const levels = this.calculateLevels();
    
    // 2. 按数据源分组
    const groups = this.groupByDataSource(levels);
    
    // 3. 计算节点位置
    const nodeLayouts = this.calculateNodePositions(groups);
    
    // 4. 计算分组边界
    const groupBounds = this.calculateGroupBounds(groups, nodeLayouts);
    
    // 5. 生成关系路径
    const relationPaths = this.calculateRelationPaths(nodeLayouts);
    
    // 6. 计算整体边界
    const overallBounds = this.calculateOverallBounds(nodeLayouts);

    return {
      nodes: nodeLayouts.map(layout => ({
        ...layout.node,
        position: { x: layout.x, y: layout.y }
      })),
      relations: relationPaths,
      groups: groupBounds,
      bounds: overallBounds
    };
  }

  /**
   * 计算节点层级
   */
  private calculateLevels(): Map<NodeId, number> {
    const levels = new Map<NodeId, number>();
    const visited = new Set<NodeId>();
    const nodes = this.model.getNodes();

    // 找到根节点（没有入边的节点）
    const rootNodes = nodes.filter(node => 
      this.model.getIncomingRelations(node.id).length === 0
    );

    // 如果没有根节点，选择第一个节点作为根节点
    if (rootNodes.length === 0 && nodes.length > 0) {
      rootNodes.push(nodes[0]);
    }

    // BFS计算层级
    const queue: { nodeId: NodeId; level: number }[] = [];
    
    // 初始化根节点
    rootNodes.forEach(node => {
      levels.set(node.id, 0);
      queue.push({ nodeId: node.id, level: 0 });
    });

    while (queue.length > 0) {
      const { nodeId, level } = queue.shift()!;
      
      if (visited.has(nodeId)) continue;
      visited.add(nodeId);

      const outgoingRelations = this.model.getOutgoingRelations(nodeId);
      
      outgoingRelations.forEach(relation => {
        const targetId = relation.targetId;
        const currentLevel = levels.get(targetId) || 0;
        const newLevel = Math.max(currentLevel, level + 1);
        
        levels.set(targetId, newLevel);
        
        if (!visited.has(targetId)) {
          queue.push({ nodeId: targetId, level: newLevel });
        }
      });
    }

    // 处理未访问的节点（可能是孤立节点）
    nodes.forEach(node => {
      if (!levels.has(node.id)) {
        levels.set(node.id, 0);
      }
    });

    return levels;
  }

  /**
   * 按数据源分组节点
   */
  private groupByDataSource(levels: Map<NodeId, number>): Map<number, Map<DataSourceId, GraphNode[]>> {
    const groups = new Map<number, Map<DataSourceId, GraphNode[]>>();
    const nodes = this.model.getNodes();

    nodes.forEach(node => {
      const level = levels.get(node.id) || 0;
      const dataSourceId = node.dataSourceId;

      if (!groups.has(level)) {
        groups.set(level, new Map());
      }

      const levelGroups = groups.get(level)!;
      if (!levelGroups.has(dataSourceId)) {
        levelGroups.set(dataSourceId, []);
      }

      levelGroups.get(dataSourceId)!.push(node);
    });

    return groups;
  }

  /**
   * 计算节点位置
   */
  private calculateNodePositions(
    groups: Map<number, Map<DataSourceId, GraphNode[]>>
  ): NodeLayout[] {
    const nodeLayouts: NodeLayout[] = [];
    const { nodeSpacing, levelSpacing, groupSpacing } = this.config;

    let currentX = 0;
    const maxLevel = Math.max(...Array.from(groups.keys()));

    for (let level = 0; level <= maxLevel; level++) {
      const levelGroups = groups.get(level) || new Map();
      let currentY = 0;
      let groupIndex = 0;

      // 计算当前层级的总高度
      let totalLevelHeight = 0;
      levelGroups.forEach(groupNodes => {
        totalLevelHeight += groupNodes.length * nodeSpacing.vertical + groupSpacing;
      });

      // 居中对齐
      currentY = -totalLevelHeight / 2;

      levelGroups.forEach((groupNodes, dataSourceId) => {
        let indexInGroup = 0;
        
        groupNodes.forEach(node => {
          const layout: NodeLayout = {
            node,
            level,
            groupIndex,
            indexInGroup,
            x: currentX,
            y: currentY + indexInGroup * nodeSpacing.vertical
          };
          
          nodeLayouts.push(layout);
          indexInGroup++;
        });

        currentY += groupNodes.length * nodeSpacing.vertical + groupSpacing;
        groupIndex++;
      });

      currentX += levelSpacing;
    }

    return nodeLayouts;
  }

  /**
   * 计算分组边界
   */
  private calculateGroupBounds(
    groups: Map<number, Map<DataSourceId, GraphNode[]>>,
    nodeLayouts: NodeLayout[]
  ): Array<{ dataSourceId: DataSourceId; bounds: { x: number; y: number; width: number; height: number } }> {
    const groupBounds: Array<{ dataSourceId: DataSourceId; bounds: { x: number; y: number; width: number; height: number } }> = [];
    const { groupSpacing } = this.config;
    const nodeSize = 40; // 假设节点大小
    const padding = 20;

    // 按数据源分组节点布局
    const layoutsByDataSource = new Map<DataSourceId, NodeLayout[]>();
    nodeLayouts.forEach(layout => {
      const dataSourceId = layout.node.dataSourceId;
      if (!layoutsByDataSource.has(dataSourceId)) {
        layoutsByDataSource.set(dataSourceId, []);
      }
      layoutsByDataSource.get(dataSourceId)!.push(layout);
    });

    layoutsByDataSource.forEach((layouts, dataSourceId) => {
      if (layouts.length === 0) return;

      const xs = layouts.map(l => l.x);
      const ys = layouts.map(l => l.y);
      
      const minX = Math.min(...xs) - nodeSize / 2 - padding;
      const maxX = Math.max(...xs) + nodeSize / 2 + padding;
      const minY = Math.min(...ys) - nodeSize / 2 - padding;
      const maxY = Math.max(...ys) + nodeSize / 2 + padding;

      groupBounds.push({
        dataSourceId,
        bounds: {
          x: minX,
          y: minY,
          width: maxX - minX,
          height: maxY - minY
        }
      });
    });

    return groupBounds;
  }

  /**
   * 计算关系路径
   */
  private calculateRelationPaths(nodeLayouts: NodeLayout[]): (GraphRelation & { path: string })[] {
    const relations = this.model.getRelations();
    const nodePositions = new Map<NodeId, { x: number; y: number }>();
    
    nodeLayouts.forEach(layout => {
      nodePositions.set(layout.node.id, { x: layout.x, y: layout.y });
    });

    return relations.map(relation => {
      const sourcePos = nodePositions.get(relation.sourceId);
      const targetPos = nodePositions.get(relation.targetId);
      
      if (!sourcePos || !targetPos) {
        return { ...relation, path: '' };
      }

      // 生成贝塞尔曲线路径
      const path = this.generateBezierPath(sourcePos, targetPos);
      
      return { ...relation, path };
    });
  }

  /**
   * 生成贝塞尔曲线路径
   */
  private generateBezierPath(
    source: { x: number; y: number },
    target: { x: number; y: number }
  ): string {
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    
    // 控制点偏移
    const controlOffset = Math.abs(dx) * 0.5;
    
    const cp1x = source.x + controlOffset;
    const cp1y = source.y;
    const cp2x = target.x - controlOffset;
    const cp2y = target.y;

    return `M ${source.x} ${source.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${target.x} ${target.y}`;
  }

  /**
   * 计算整体边界
   */
  private calculateOverallBounds(nodeLayouts: NodeLayout[]): { x: number; y: number; width: number; height: number } {
    if (nodeLayouts.length === 0) {
      return { x: 0, y: 0, width: 0, height: 0 };
    }

    const xs = nodeLayouts.map(l => l.x);
    const ys = nodeLayouts.map(l => l.y);
    const nodeSize = 40;
    const padding = 50;
    
    const minX = Math.min(...xs) - nodeSize / 2 - padding;
    const maxX = Math.max(...xs) + nodeSize / 2 + padding;
    const minY = Math.min(...ys) - nodeSize / 2 - padding;
    const maxY = Math.max(...ys) + nodeSize / 2 + padding;

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY
    };
  }

  /**
   * 更新布局配置
   */
  updateConfig(config: Partial<LayoutConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * 获取当前配置
   */
  getConfig(): LayoutConfig {
    return { ...this.config };
  }
}

/**
 * 创建布局引擎实例
 */
export function createLayoutEngine(config?: Partial<LayoutConfig>): GraphLayoutEngine {
  return new GraphLayoutEngine(config);
}

/**
 * 计算图谱布局的便捷函数
 */
export function calculateGraphLayout(
  data: GraphData,
  config?: Partial<LayoutConfig>
): LayoutResult {
  const engine = createLayoutEngine(config);
  return engine.calculateLayout(data);
}