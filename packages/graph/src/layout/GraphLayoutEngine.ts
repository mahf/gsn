import {
  GraphData,
  GraphNode,
  GraphRelation,
  LayoutConfig,
  LayoutResult,
  NodeId,
  RelationId
} from '../types/core';

/**
 * 默认布局配置
 */
export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  algorithm: 'force',
  iterations: 300,
  nodeSpacing: 50,
  levelSpacing: 100,
  edgeLength: 100,
  repulsion: 1000,
  attraction: 0.1,
  damping: 0.9,
  gravity: 0.1,
  centerForce: 0.01,
  preventOverlap: true,
  clusterByDataSource: false,
  clusterByType: false
};

/**
 * 节点布局信息
 */
export interface NodeLayout {
  id: NodeId;
  x: number;
  y: number;
  vx?: number; // 速度
  vy?: number;
  fx?: number; // 固定位置
  fy?: number;
  level?: number;
  cluster?: string;
}

/**
 * 分组布局信息
 */
export interface GroupLayout {
  id: string;
  nodes: NodeId[];
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * 图谱布局引擎
 */
export class GraphLayoutEngine {
  private config: LayoutConfig;
  private nodeLayouts: Map<NodeId, NodeLayout>;
  private groups: Map<string, GroupLayout>;

  constructor(config?: Partial<LayoutConfig>) {
    this.config = { ...DEFAULT_LAYOUT_CONFIG, ...config };
    this.nodeLayouts = new Map();
    this.groups = new Map();
  }

  /**
   * 更新配置
   */
  updateConfig(config: Partial<LayoutConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * 获取配置
   */
  getConfig(): LayoutConfig {
    return { ...this.config };
  }

  /**
   * 计算布局
   */
  calculateLayout(data: GraphData): LayoutResult {
    // 初始化节点布局
    this.initializeNodeLayouts(data.nodes);

    // 根据算法计算布局
    switch (this.config.algorithm) {
      case 'force':
        return this.calculateForceLayout(data);
      case 'hierarchical':
        return this.calculateHierarchicalLayout(data);
      case 'circular':
        return this.calculateCircularLayout(data);
      case 'grid':
        return this.calculateGridLayout(data);
      case 'radial':
        return this.calculateRadialLayout(data);
      default:
        return this.calculateForceLayout(data);
    }
  }

  /**
   * 初始化节点布局
   */
  private initializeNodeLayouts(nodes: GraphNode[]): void {
    this.nodeLayouts.clear();

    nodes.forEach(node => {
      const layout: NodeLayout = {
        id: node.id,
        x: node.position?.x ?? Math.random() * 800,
        y: node.position?.y ?? Math.random() * 600,
        vx: 0,
        vy: 0
      };
      this.nodeLayouts.set(node.id, layout);
    });
  }

  /**
   * 力导向布局
   */
  private calculateForceLayout(data: GraphData): LayoutResult {
    const { iterations, repulsion, attraction, damping, gravity, centerForce } = this.config;
    
    // 计算图的中心
    const centerX = 400;
    const centerY = 300;

    for (let i = 0; i < iterations; i++) {
      // 计算斥力
      this.applyRepulsionForces(repulsion);
      
      // 计算引力
      this.applyAttractionForces(data.relations, attraction);
      
      // 计算重力
      this.applyGravityForces(centerX, centerY, gravity);
      
      // 计算中心力
      this.applyCenterForces(centerX, centerY, centerForce);
      
      // 更新位置
      this.updatePositions(damping);
      
      // 防止重叠
      if (this.config.preventOverlap) {
        this.preventOverlap();
      }
    }

    return this.buildLayoutResult(data);
  }

  /**
   * 层次布局
   */
  private calculateHierarchicalLayout(data: GraphData): LayoutResult {
    // 计算节点层级
    const levels = this.calculateNodeLevels(data);
    const { levelSpacing, nodeSpacing } = this.config;

    // 按层级排列节点
    const levelNodes: Map<number, NodeId[]> = new Map();
    levels.forEach((level, nodeId) => {
      if (!levelNodes.has(level)) {
        levelNodes.set(level, []);
      }
      levelNodes.get(level)!.push(nodeId);
    });

    // 计算每层的位置
    levelNodes.forEach((nodeIds, level) => {
      const y = level * levelSpacing;
      const totalWidth = (nodeIds.length - 1) * nodeSpacing;
      const startX = -totalWidth / 2;

      nodeIds.forEach((nodeId, index) => {
        const layout = this.nodeLayouts.get(nodeId);
        if (layout) {
          layout.x = startX + index * nodeSpacing;
          layout.y = y;
          layout.level = level;
        }
      });
    });

    return this.buildLayoutResult(data);
  }

  /**
   * 圆形布局
   */
  private calculateCircularLayout(data: GraphData): LayoutResult {
    const nodes = Array.from(this.nodeLayouts.values());
    const radius = Math.max(200, nodes.length * 10);
    const centerX = 400;
    const centerY = 300;

    nodes.forEach((layout, index) => {
      const angle = (2 * Math.PI * index) / nodes.length;
      layout.x = centerX + radius * Math.cos(angle);
      layout.y = centerY + radius * Math.sin(angle);
    });

    return this.buildLayoutResult(data);
  }

  /**
   * 网格布局
   */
  private calculateGridLayout(data: GraphData): LayoutResult {
    const nodes = Array.from(this.nodeLayouts.values());
    const { nodeSpacing } = this.config;
    const cols = Math.ceil(Math.sqrt(nodes.length));

    nodes.forEach((layout, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      layout.x = col * nodeSpacing;
      layout.y = row * nodeSpacing;
    });

    return this.buildLayoutResult(data);
  }

  /**
   * 径向布局
   */
  private calculateRadialLayout(data: GraphData): LayoutResult {
    // 找到度数最高的节点作为中心
    const degrees = this.calculateNodeDegrees(data);
    const centerNodeId = Array.from(degrees.entries())
      .sort((a, b) => b[1] - a[1])[0]?.[0];

    if (!centerNodeId) {
      return this.calculateCircularLayout(data);
    }

    // 计算每个节点到中心的距离
    const distances = this.calculateDistancesToCenter(data, centerNodeId);
    const maxDistance = Math.max(...distances.values());

    // 按距离分层
    const layers: Map<number, NodeId[]> = new Map();
    distances.forEach((distance, nodeId) => {
      if (!layers.has(distance)) {
        layers.set(distance, []);
      }
      layers.get(distance)!.push(nodeId);
    });

    // 设置中心节点位置
    const centerX = 400;
    const centerY = 300;
    const centerLayout = this.nodeLayouts.get(centerNodeId);
    if (centerLayout) {
      centerLayout.x = centerX;
      centerLayout.y = centerY;
    }

    // 设置其他层的节点位置
    layers.forEach((nodeIds, distance) => {
      if (distance === 0) return; // 跳过中心节点
      
      const radius = (distance / maxDistance) * 300;
      nodeIds.forEach((nodeId, index) => {
        const angle = (2 * Math.PI * index) / nodeIds.length;
        const layout = this.nodeLayouts.get(nodeId);
        if (layout) {
          layout.x = centerX + radius * Math.cos(angle);
          layout.y = centerY + radius * Math.sin(angle);
        }
      });
    });

    return this.buildLayoutResult(data);
  }

  /**
   * 应用斥力
   */
  private applyRepulsionForces(repulsion: number): void {
    const layouts = Array.from(this.nodeLayouts.values());
    
    for (let i = 0; i < layouts.length; i++) {
      for (let j = i + 1; j < layouts.length; j++) {
        const layout1 = layouts[i];
        const layout2 = layouts[j];
        
        const dx = layout2.x - layout1.x;
        const dy = layout2.y - layout1.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;
        
        const force = repulsion / (distance * distance);
        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;
        
        layout1.vx = (layout1.vx || 0) - fx;
        layout1.vy = (layout1.vy || 0) - fy;
        layout2.vx = (layout2.vx || 0) + fx;
        layout2.vy = (layout2.vy || 0) + fy;
      }
    }
  }

  /**
   * 应用引力
   */
  private applyAttractionForces(relations: GraphRelation[], attraction: number): void {
    relations.forEach(relation => {
      const sourceLayout = this.nodeLayouts.get(relation.sourceId);
      const targetLayout = this.nodeLayouts.get(relation.targetId);
      
      if (sourceLayout && targetLayout) {
        const dx = targetLayout.x - sourceLayout.x;
        const dy = targetLayout.y - sourceLayout.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;
        
        const force = attraction * distance;
        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;
        
        sourceLayout.vx = (sourceLayout.vx || 0) + fx;
        sourceLayout.vy = (sourceLayout.vy || 0) + fy;
        targetLayout.vx = (targetLayout.vx || 0) - fx;
        targetLayout.vy = (targetLayout.vy || 0) - fy;
      }
    });
  }

  /**
   * 应用重力
   */
  private applyGravityForces(centerX: number, centerY: number, gravity: number): void {
    this.nodeLayouts.forEach(layout => {
      const dx = centerX - layout.x;
      const dy = centerY - layout.y;
      
      layout.vx = (layout.vx || 0) + dx * gravity;
      layout.vy = (layout.vy || 0) + dy * gravity;
    });
  }

  /**
   * 应用中心力
   */
  private applyCenterForces(centerX: number, centerY: number, centerForce: number): void {
    this.nodeLayouts.forEach(layout => {
      layout.vx = (layout.vx || 0) + (centerX - layout.x) * centerForce;
      layout.vy = (layout.vy || 0) + (centerY - layout.y) * centerForce;
    });
  }

  /**
   * 更新位置
   */
  private updatePositions(damping: number): void {
    this.nodeLayouts.forEach(layout => {
      if (layout.fx === undefined) {
        layout.vx = (layout.vx || 0) * damping;
        layout.x += layout.vx || 0;
      }
      
      if (layout.fy === undefined) {
        layout.vy = (layout.vy || 0) * damping;
        layout.y += layout.vy || 0;
      }
    });
  }

  /**
   * 防止重叠
   */
  private preventOverlap(): void {
    const layouts = Array.from(this.nodeLayouts.values());
    const minDistance = this.config.nodeSpacing || 50;
    
    for (let i = 0; i < layouts.length; i++) {
      for (let j = i + 1; j < layouts.length; j++) {
        const layout1 = layouts[i];
        const layout2 = layouts[j];
        
        const dx = layout2.x - layout1.x;
        const dy = layout2.y - layout1.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < minDistance && distance > 0) {
          const overlap = minDistance - distance;
          const moveX = (dx / distance) * overlap * 0.5;
          const moveY = (dy / distance) * overlap * 0.5;
          
          layout1.x -= moveX;
          layout1.y -= moveY;
          layout2.x += moveX;
          layout2.y += moveY;
        }
      }
    }
  }

  /**
   * 计算节点层级
   */
  private calculateNodeLevels(data: GraphData): Map<NodeId, number> {
    const levels = new Map<NodeId, number>();
    const visited = new Set<NodeId>();
    const adjacencyList = this.buildAdjacencyList(data);
    
    // 找到根节点（入度为0的节点）
    const inDegrees = new Map<NodeId, number>();
    data.nodes.forEach(node => inDegrees.set(node.id, 0));
    data.relations.forEach(relation => {
      const currentInDegree = inDegrees.get(relation.targetId) || 0;
      inDegrees.set(relation.targetId, currentInDegree + 1);
    });
    
    const roots = data.nodes.filter(node => (inDegrees.get(node.id) || 0) === 0);
    
    // BFS计算层级
    const queue: Array<{ nodeId: NodeId; level: number }> = [];
    roots.forEach(root => {
      levels.set(root.id, 0);
      queue.push({ nodeId: root.id, level: 0 });
    });
    
    while (queue.length > 0) {
      const { nodeId, level } = queue.shift()!;
      
      if (visited.has(nodeId)) continue;
      visited.add(nodeId);
      
      const neighbors = adjacencyList.get(nodeId) || [];
      neighbors.forEach(neighborId => {
        if (!visited.has(neighborId)) {
          const currentLevel = levels.get(neighborId);
          const newLevel = level + 1;
          
          if (currentLevel === undefined || newLevel < currentLevel) {
            levels.set(neighborId, newLevel);
            queue.push({ nodeId: neighborId, level: newLevel });
          }
        }
      });
    }
    
    // 为未访问的节点设置默认层级
    data.nodes.forEach(node => {
      if (!levels.has(node.id)) {
        levels.set(node.id, 0);
      }
    });
    
    return levels;
  }

  /**
   * 构建邻接表
   */
  private buildAdjacencyList(data: GraphData): Map<NodeId, NodeId[]> {
    const adjacencyList = new Map<NodeId, NodeId[]>();
    
    data.nodes.forEach(node => {
      adjacencyList.set(node.id, []);
    });
    
    data.relations.forEach(relation => {
      const sourceNeighbors = adjacencyList.get(relation.sourceId) || [];
      sourceNeighbors.push(relation.targetId);
      adjacencyList.set(relation.sourceId, sourceNeighbors);
    });
    
    return adjacencyList;
  }

  /**
   * 计算节点度数
   */
  private calculateNodeDegrees(data: GraphData): Map<NodeId, number> {
    const degrees = new Map<NodeId, number>();
    
    data.nodes.forEach(node => {
      degrees.set(node.id, 0);
    });
    
    data.relations.forEach(relation => {
      const sourceDegree = degrees.get(relation.sourceId) || 0;
      const targetDegree = degrees.get(relation.targetId) || 0;
      
      degrees.set(relation.sourceId, sourceDegree + 1);
      degrees.set(relation.targetId, targetDegree + 1);
    });
    
    return degrees;
  }

  /**
   * 计算到中心节点的距离
   */
  private calculateDistancesToCenter(data: GraphData, centerNodeId: NodeId): Map<NodeId, number> {
    const distances = new Map<NodeId, number>();
    const visited = new Set<NodeId>();
    const queue: Array<{ nodeId: NodeId; distance: number }> = [];
    
    distances.set(centerNodeId, 0);
    queue.push({ nodeId: centerNodeId, distance: 0 });
    
    const adjacencyList = this.buildUndirectedAdjacencyList(data);
    
    while (queue.length > 0) {
      const { nodeId, distance } = queue.shift()!;
      
      if (visited.has(nodeId)) continue;
      visited.add(nodeId);
      
      const neighbors = adjacencyList.get(nodeId) || [];
      neighbors.forEach(neighborId => {
        if (!visited.has(neighborId)) {
          const newDistance = distance + 1;
          const currentDistance = distances.get(neighborId);
          
          if (currentDistance === undefined || newDistance < currentDistance) {
            distances.set(neighborId, newDistance);
            queue.push({ nodeId: neighborId, distance: newDistance });
          }
        }
      });
    }
    
    // 为未连接的节点设置最大距离
    data.nodes.forEach(node => {
      if (!distances.has(node.id)) {
        distances.set(node.id, 999);
      }
    });
    
    return distances;
  }

  /**
   * 构建无向邻接表
   */
  private buildUndirectedAdjacencyList(data: GraphData): Map<NodeId, NodeId[]> {
    const adjacencyList = new Map<NodeId, NodeId[]>();
    
    data.nodes.forEach(node => {
      adjacencyList.set(node.id, []);
    });
    
    data.relations.forEach(relation => {
      const sourceNeighbors = adjacencyList.get(relation.sourceId) || [];
      const targetNeighbors = adjacencyList.get(relation.targetId) || [];
      
      sourceNeighbors.push(relation.targetId);
      targetNeighbors.push(relation.sourceId);
      
      adjacencyList.set(relation.sourceId, sourceNeighbors);
      adjacencyList.set(relation.targetId, targetNeighbors);
    });
    
    return adjacencyList;
  }

  /**
   * 构建布局结果
   */
  private buildLayoutResult(data: GraphData): LayoutResult {
    const nodes = Array.from(this.nodeLayouts.values()).map(layout => ({
      id: layout.id,
      x: layout.x,
      y: layout.y,
      level: layout.level,
      cluster: layout.cluster
    }));
    
    const relations = data.relations.map(relation => ({
      id: relation.id,
      sourceId: relation.sourceId,
      targetId: relation.targetId,
      points: this.calculateRelationPath(relation)
    }));
    
    // 计算边界
    const xs = nodes.map(n => n.x);
    const ys = nodes.map(n => n.y);
    const bounds = {
      minX: Math.min(...xs) - 50,
      maxX: Math.max(...xs) + 50,
      minY: Math.min(...ys) - 50,
      maxY: Math.max(...ys) + 50
    };
    
    // 构建集群信息
    const clusters = Array.from(this.groups.values()).map(group => ({
      id: group.id,
      nodes: group.nodes,
      bounds: {
        x: group.x,
        y: group.y,
        width: group.width,
        height: group.height
      }
    }));
    
    return {
      nodes,
      relations,
      bounds,
      clusters
    };
  }

  /**
   * 计算关系路径
   */
  private calculateRelationPath(relation: GraphRelation): Array<{ x: number; y: number }> {
    const sourceLayout = this.nodeLayouts.get(relation.sourceId);
    const targetLayout = this.nodeLayouts.get(relation.targetId);
    
    if (!sourceLayout || !targetLayout) {
      return [];
    }
    
    // 简单的直线路径，可以扩展为曲线路径
    return [
      { x: sourceLayout.x, y: sourceLayout.y },
      { x: targetLayout.x, y: targetLayout.y }
    ];
  }
}

/**
 * 创建布局引擎实例
 */
export function createLayoutEngine(config?: Partial<LayoutConfig>): GraphLayoutEngine {
  return new GraphLayoutEngine(config);
}

/**
 * 计算图谱布局
 */
export function calculateGraphLayout(
  data: GraphData,
  config?: Partial<LayoutConfig>
): LayoutResult {
  const engine = new GraphLayoutEngine(config);
  return engine.calculateLayout(data);
}