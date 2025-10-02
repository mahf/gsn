import {
  GraphData,
  GraphNode,
  GraphRelation,
  DataSource,
  NodeId,
  RelationId,
  DataSourceId
} from '../types/core';
import { nanoid } from 'nanoid';

/**
 * 图谱数据模型
 * 负责管理节点、关系和数据源的增删改查操作
 */
export class GraphModel {
  private data: GraphData;
  private nodeIndex: Map<NodeId, GraphNode>;
  private relationIndex: Map<RelationId, GraphRelation>;
  private dataSourceIndex: Map<DataSourceId, DataSource>;
  private nodeRelations: Map<NodeId, Set<RelationId>>;
  private listeners: Set<(data: GraphData) => void>;

  constructor(initialData?: GraphData) {
    this.data = initialData || {
      nodes: [],
      relations: [],
      dataSources: []
    };
    
    this.nodeIndex = new Map();
    this.relationIndex = new Map();
    this.dataSourceIndex = new Map();
    this.nodeRelations = new Map();
    this.listeners = new Set();
    
    this.buildIndexes();
  }

  /**
   * 构建索引
   */
  private buildIndexes(): void {
    // 清空索引
    this.nodeIndex.clear();
    this.relationIndex.clear();
    this.dataSourceIndex.clear();
    this.nodeRelations.clear();

    // 构建节点索引
    this.data.nodes.forEach(node => {
      this.nodeIndex.set(node.id, node);
      this.nodeRelations.set(node.id, new Set());
    });

    // 构建关系索引
    this.data.relations.forEach(relation => {
      this.relationIndex.set(relation.id, relation);
      
      // 建立节点-关系映射
      const sourceRelations = this.nodeRelations.get(relation.sourceId);
      if (sourceRelations) {
        sourceRelations.add(relation.id);
      }
      
      const targetRelations = this.nodeRelations.get(relation.targetId);
      if (targetRelations) {
        targetRelations.add(relation.id);
      }
    });

    // 构建数据源索引
    this.data.dataSources.forEach(dataSource => {
      this.dataSourceIndex.set(dataSource.id, dataSource);
    });
  }

  /**
   * 通知监听器
   */
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.data));
  }

  /**
   * 添加数据变更监听器
   */
  addListener(listener: (data: GraphData) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * 获取完整数据
   */
  getData(): GraphData {
    return {
      nodes: [...this.data.nodes],
      relations: [...this.data.relations],
      dataSources: [...this.data.dataSources]
    };
  }

  /**
   * 设置数据
   */
  setData(data: GraphData): void {
    this.data = {
      nodes: [...data.nodes],
      relations: [...data.relations],
      dataSources: [...data.dataSources]
    };
    this.buildIndexes();
    this.notifyListeners();
  }

  // 节点操作
  
  /**
   * 添加节点
   */
  addNode(node: Omit<GraphNode, 'id'>): GraphNode {
    const newNode: GraphNode = {
      ...node,
      id: nanoid(),
      metadata: {
        ...node.metadata,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    };
    
    this.data.nodes.push(newNode);
    this.nodeIndex.set(newNode.id, newNode);
    this.nodeRelations.set(newNode.id, new Set());
    
    this.notifyListeners();
    return newNode;
  }

  /**
   * 获取节点
   */
  getNode(id: NodeId): GraphNode | undefined {
    return this.nodeIndex.get(id);
  }

  /**
   * 获取所有节点
   */
  getNodes(): GraphNode[] {
    return [...this.data.nodes];
  }

  /**
   * 更新节点
   */
  updateNode(id: NodeId, updates: Partial<GraphNode>): boolean {
    const node = this.nodeIndex.get(id);
    if (!node) return false;

    const updatedNode = {
      ...node,
      ...updates,
      id, // 确保ID不被覆盖
      metadata: {
        ...node.metadata,
        ...updates.metadata,
        updatedAt: new Date()
      }
    };

    // 更新数组中的节点
    const index = this.data.nodes.findIndex(n => n.id === id);
    if (index !== -1) {
      this.data.nodes[index] = updatedNode;
      this.nodeIndex.set(id, updatedNode);
      this.notifyListeners();
      return true;
    }

    return false;
  }

  /**
   * 删除节点
   */
  removeNode(id: NodeId): boolean {
    const node = this.nodeIndex.get(id);
    if (!node) return false;

    // 删除相关的关系
    const relatedRelations = this.nodeRelations.get(id);
    if (relatedRelations) {
      relatedRelations.forEach(relationId => {
        this.removeRelation(relationId);
      });
    }

    // 删除节点
    this.data.nodes = this.data.nodes.filter(n => n.id !== id);
    this.nodeIndex.delete(id);
    this.nodeRelations.delete(id);

    this.notifyListeners();
    return true;
  }

  // 关系操作

  /**
   * 添加关系
   */
  addRelation(relation: Omit<GraphRelation, 'id'>): GraphRelation | null {
    // 验证源节点和目标节点是否存在
    if (!this.nodeIndex.has(relation.sourceId) || !this.nodeIndex.has(relation.targetId)) {
      return null;
    }

    const newRelation: GraphRelation = {
      ...relation,
      id: nanoid(),
      metadata: {
        ...relation.metadata,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    };

    this.data.relations.push(newRelation);
    this.relationIndex.set(newRelation.id, newRelation);

    // 更新节点-关系映射
    this.nodeRelations.get(relation.sourceId)?.add(newRelation.id);
    this.nodeRelations.get(relation.targetId)?.add(newRelation.id);

    this.notifyListeners();
    return newRelation;
  }

  /**
   * 获取关系
   */
  getRelation(id: RelationId): GraphRelation | undefined {
    return this.relationIndex.get(id);
  }

  /**
   * 获取所有关系
   */
  getRelations(): GraphRelation[] {
    return [...this.data.relations];
  }

  /**
   * 获取节点的关系
   */
  getNodeRelations(nodeId: NodeId): GraphRelation[] {
    const relationIds = this.nodeRelations.get(nodeId);
    if (!relationIds) return [];

    return Array.from(relationIds)
      .map(id => this.relationIndex.get(id))
      .filter((relation): relation is GraphRelation => relation !== undefined);
  }

  /**
   * 更新关系
   */
  updateRelation(id: RelationId, updates: Partial<GraphRelation>): boolean {
    const relation = this.relationIndex.get(id);
    if (!relation) return false;

    const updatedRelation = {
      ...relation,
      ...updates,
      id, // 确保ID不被覆盖
      metadata: {
        ...relation.metadata,
        ...updates.metadata,
        updatedAt: new Date()
      }
    };

    // 更新数组中的关系
    const index = this.data.relations.findIndex(r => r.id === id);
    if (index !== -1) {
      this.data.relations[index] = updatedRelation;
      this.relationIndex.set(id, updatedRelation);
      this.notifyListeners();
      return true;
    }

    return false;
  }

  /**
   * 删除关系
   */
  removeRelation(id: RelationId): boolean {
    const relation = this.relationIndex.get(id);
    if (!relation) return false;

    // 从节点-关系映射中移除
    this.nodeRelations.get(relation.sourceId)?.delete(id);
    this.nodeRelations.get(relation.targetId)?.delete(id);

    // 删除关系
    this.data.relations = this.data.relations.filter(r => r.id !== id);
    this.relationIndex.delete(id);

    this.notifyListeners();
    return true;
  }

  // 数据源操作

  /**
   * 添加数据源
   */
  addDataSource(dataSource: Omit<DataSource, 'id'>): DataSource {
    const newDataSource: DataSource = {
      ...dataSource,
      id: nanoid(),
      metadata: {
        ...dataSource.metadata,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    };

    this.data.dataSources.push(newDataSource);
    this.dataSourceIndex.set(newDataSource.id, newDataSource);

    this.notifyListeners();
    return newDataSource;
  }

  /**
   * 获取数据源
   */
  getDataSource(id: DataSourceId): DataSource | undefined {
    return this.dataSourceIndex.get(id);
  }

  /**
   * 获取所有数据源
   */
  getDataSources(): DataSource[] {
    return [...this.data.dataSources];
  }

  /**
   * 更新数据源
   */
  updateDataSource(id: DataSourceId, updates: Partial<DataSource>): boolean {
    const dataSource = this.dataSourceIndex.get(id);
    if (!dataSource) return false;

    const updatedDataSource = {
      ...dataSource,
      ...updates,
      id, // 确保ID不被覆盖
      metadata: {
        ...dataSource.metadata,
        ...updates.metadata,
        updatedAt: new Date()
      }
    };

    // 更新数组中的数据源
    const index = this.data.dataSources.findIndex(ds => ds.id === id);
    if (index !== -1) {
      this.data.dataSources[index] = updatedDataSource;
      this.dataSourceIndex.set(id, updatedDataSource);
      this.notifyListeners();
      return true;
    }

    return false;
  }

  /**
   * 删除数据源
   */
  removeDataSource(id: DataSourceId): boolean {
    const dataSource = this.dataSourceIndex.get(id);
    if (!dataSource) return false;

    // 检查是否有节点或关系使用此数据源
    const hasNodes = this.data.nodes.some(node => node.dataSourceId === id);
    const hasRelations = this.data.relations.some(relation => relation.dataSourceId === id);

    if (hasNodes || hasRelations) {
      return false; // 不能删除正在使用的数据源
    }

    // 删除数据源
    this.data.dataSources = this.data.dataSources.filter(ds => ds.id !== id);
    this.dataSourceIndex.delete(id);

    this.notifyListeners();
    return true;
  }

  // 查询方法

  /**
   * 根据类型获取节点
   */
  getNodesByType(type: string): GraphNode[] {
    return this.data.nodes.filter(node => node.type === type);
  }

  /**
   * 根据数据源获取节点
   */
  getNodesByDataSource(dataSourceId: DataSourceId): GraphNode[] {
    return this.data.nodes.filter(node => node.dataSourceId === dataSourceId);
  }

  /**
   * 根据类型获取关系
   */
  getRelationsByType(type: string): GraphRelation[] {
    return this.data.relations.filter(relation => relation.type === type);
  }

  /**
   * 获取节点的邻居
   */
  getNeighbors(nodeId: NodeId): GraphNode[] {
    const neighbors: GraphNode[] = [];
    const relationIds = this.nodeRelations.get(nodeId);
    
    if (relationIds) {
      relationIds.forEach(relationId => {
        const relation = this.relationIndex.get(relationId);
        if (relation) {
          const neighborId = relation.sourceId === nodeId ? relation.targetId : relation.sourceId;
          const neighbor = this.nodeIndex.get(neighborId);
          if (neighbor) {
            neighbors.push(neighbor);
          }
        }
      });
    }

    return neighbors;
  }

  /**
   * 清空所有数据
   */
  clear(): void {
    this.data = {
      nodes: [],
      relations: [],
      dataSources: []
    };
    this.buildIndexes();
    this.notifyListeners();
  }

  /**
   * 获取统计信息
   */
  getStatistics() {
    return {
      nodeCount: this.data.nodes.length,
      relationCount: this.data.relations.length,
      dataSourceCount: this.data.dataSources.length,
      nodeTypes: this.getNodeTypeStats(),
      relationTypes: this.getRelationTypeStats()
    };
  }

  private getNodeTypeStats(): Record<string, number> {
    const stats: Record<string, number> = {};
    this.data.nodes.forEach(node => {
      stats[node.type] = (stats[node.type] || 0) + 1;
    });
    return stats;
  }

  private getRelationTypeStats(): Record<string, number> {
    const stats: Record<string, number> = {};
    this.data.relations.forEach(relation => {
      stats[relation.type] = (stats[relation.type] || 0) + 1;
    });
    return stats;
  }
}

/**
 * 创建图谱模型实例
 */
export function createGraphModel(initialData?: GraphData): GraphModel {
  return new GraphModel(initialData);
}