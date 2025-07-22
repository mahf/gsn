import { nanoid } from 'nanoid';
import {
  GraphData,
  GraphNode,
  GraphRelation,
  DataSource,
  NodeId,
  RelationId,
  DataSourceId,
  GraphFilter
} from '../types';

/**
 * 知识图谱数据模型类
 * 负责管理节点、关系和数据源的增删改查操作
 */
export class GraphModel {
  private data: GraphData;

  constructor(initialData?: Partial<GraphData>) {
    this.data = {
      nodes: [],
      relations: [],
      dataSources: [],
      ...initialData
    };
  }

  /**
   * 获取完整的图谱数据
   */
  getData(): GraphData {
    return { ...this.data };
  }

  /**
   * 设置图谱数据
   */
  setData(data: GraphData): void {
    this.data = { ...data };
  }

  // ========== 节点操作 ==========

  /**
   * 添加节点
   */
  addNode(node: Omit<GraphNode, 'id'>): GraphNode {
    const newNode: GraphNode = {
      id: nanoid(),
      ...node
    };
    this.data.nodes.push(newNode);
    return newNode;
  }

  /**
   * 获取节点
   */
  getNode(id: NodeId): GraphNode | undefined {
    return this.data.nodes.find(node => node.id === id);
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
  updateNode(id: NodeId, updates: Partial<Omit<GraphNode, 'id'>>): GraphNode | null {
    const index = this.data.nodes.findIndex(node => node.id === id);
    if (index === -1) return null;

    this.data.nodes[index] = { ...this.data.nodes[index], ...updates };
    return this.data.nodes[index];
  }

  /**
   * 删除节点（同时删除相关的关系）
   */
  removeNode(id: NodeId): boolean {
    const nodeIndex = this.data.nodes.findIndex(node => node.id === id);
    if (nodeIndex === -1) return false;

    // 删除节点
    this.data.nodes.splice(nodeIndex, 1);

    // 删除相关关系
    this.data.relations = this.data.relations.filter(
      relation => relation.sourceId !== id && relation.targetId !== id
    );

    return true;
  }

  /**
   * 根据数据源获取节点
   */
  getNodesByDataSource(dataSourceId: DataSourceId): GraphNode[] {
    return this.data.nodes.filter(node => node.dataSourceId === dataSourceId);
  }

  /**
   * 根据类型获取节点
   */
  getNodesByType(type: string): GraphNode[] {
    return this.data.nodes.filter(node => node.type === type);
  }

  // ========== 关系操作 ==========

  /**
   * 添加关系
   */
  addRelation(relation: Omit<GraphRelation, 'id'>): GraphRelation | null {
    // 检查源节点和目标节点是否存在
    const sourceExists = this.data.nodes.some(node => node.id === relation.sourceId);
    const targetExists = this.data.nodes.some(node => node.id === relation.targetId);

    if (!sourceExists || !targetExists) {
      return null;
    }

    const newRelation: GraphRelation = {
      id: nanoid(),
      ...relation
    };
    this.data.relations.push(newRelation);
    return newRelation;
  }

  /**
   * 获取关系
   */
  getRelation(id: RelationId): GraphRelation | undefined {
    return this.data.relations.find(relation => relation.id === id);
  }

  /**
   * 获取所有关系
   */
  getRelations(): GraphRelation[] {
    return [...this.data.relations];
  }

  /**
   * 更新关系
   */
  updateRelation(id: RelationId, updates: Partial<Omit<GraphRelation, 'id'>>): GraphRelation | null {
    const index = this.data.relations.findIndex(relation => relation.id === id);
    if (index === -1) return null;

    this.data.relations[index] = { ...this.data.relations[index], ...updates };
    return this.data.relations[index];
  }

  /**
   * 删除关系
   */
  removeRelation(id: RelationId): boolean {
    const index = this.data.relations.findIndex(relation => relation.id === id);
    if (index === -1) return false;

    this.data.relations.splice(index, 1);
    return true;
  }

  /**
   * 获取节点的所有出边关系
   */
  getOutgoingRelations(nodeId: NodeId): GraphRelation[] {
    return this.data.relations.filter(relation => relation.sourceId === nodeId);
  }

  /**
   * 获取节点的所有入边关系
   */
  getIncomingRelations(nodeId: NodeId): GraphRelation[] {
    return this.data.relations.filter(relation => relation.targetId === nodeId);
  }

  /**
   * 获取节点的所有相关关系
   */
  getNodeRelations(nodeId: NodeId): GraphRelation[] {
    return this.data.relations.filter(
      relation => relation.sourceId === nodeId || relation.targetId === nodeId
    );
  }

  /**
   * 获取两个节点之间的关系
   */
  getRelationsBetween(sourceId: NodeId, targetId: NodeId): GraphRelation[] {
    return this.data.relations.filter(
      relation => 
        (relation.sourceId === sourceId && relation.targetId === targetId) ||
        (relation.sourceId === targetId && relation.targetId === sourceId)
    );
  }

  // ========== 数据源操作 ==========

  /**
   * 添加数据源
   */
  addDataSource(dataSource: Omit<DataSource, 'id'>): DataSource {
    const newDataSource: DataSource = {
      id: nanoid(),
      visible: true,
      expanded: true,
      ...dataSource
    };
    this.data.dataSources.push(newDataSource);
    return newDataSource;
  }

  /**
   * 获取数据源
   */
  getDataSource(id: DataSourceId): DataSource | undefined {
    return this.data.dataSources.find(ds => ds.id === id);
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
  updateDataSource(id: DataSourceId, updates: Partial<Omit<DataSource, 'id'>>): DataSource | null {
    const index = this.data.dataSources.findIndex(ds => ds.id === id);
    if (index === -1) return null;

    this.data.dataSources[index] = { ...this.data.dataSources[index], ...updates };
    return this.data.dataSources[index];
  }

  /**
   * 删除数据源（同时删除相关节点和关系）
   */
  removeDataSource(id: DataSourceId): boolean {
    const dsIndex = this.data.dataSources.findIndex(ds => ds.id === id);
    if (dsIndex === -1) return false;

    // 获取要删除的节点ID
    const nodeIdsToRemove = this.data.nodes
      .filter(node => node.dataSourceId === id)
      .map(node => node.id);

    // 删除节点
    this.data.nodes = this.data.nodes.filter(node => node.dataSourceId !== id);

    // 删除相关关系
    this.data.relations = this.data.relations.filter(
      relation => 
        !nodeIdsToRemove.includes(relation.sourceId) && 
        !nodeIdsToRemove.includes(relation.targetId)
    );

    // 删除数据源
    this.data.dataSources.splice(dsIndex, 1);

    return true;
  }

  // ========== 查询和过滤 ==========

  /**
   * 根据过滤器获取过滤后的数据
   */
  getFilteredData(filter: GraphFilter): GraphData {
    let filteredNodes = [...this.data.nodes];
    let filteredRelations = [...this.data.relations];
    let filteredDataSources = [...this.data.dataSources];

    // 过滤数据源
    if (filter.dataSources && filter.dataSources.length > 0) {
      filteredDataSources = filteredDataSources.filter(ds => 
        filter.dataSources!.includes(ds.id)
      );
      filteredNodes = filteredNodes.filter(node => 
        filter.dataSources!.includes(node.dataSourceId)
      );
    }

    // 过滤节点类型
    if (filter.nodeTypes && filter.nodeTypes.length > 0) {
      filteredNodes = filteredNodes.filter(node => 
        filter.nodeTypes!.includes(node.type)
      );
    }

    // 自定义节点过滤
    if (filter.customNodeFilter) {
      filteredNodes = filteredNodes.filter(filter.customNodeFilter);
    }

    // 获取过滤后节点的ID集合
    const nodeIds = new Set(filteredNodes.map(node => node.id));

    // 过滤关系（只保留两端节点都存在的关系）
    filteredRelations = filteredRelations.filter(relation => 
      nodeIds.has(relation.sourceId) && nodeIds.has(relation.targetId)
    );

    // 过滤关系类型
    if (filter.relationTypes && filter.relationTypes.length > 0) {
      filteredRelations = filteredRelations.filter(relation => 
        filter.relationTypes!.includes(relation.type)
      );
    }

    // 自定义关系过滤
    if (filter.customRelationFilter) {
      filteredRelations = filteredRelations.filter(filter.customRelationFilter);
    }

    return {
      nodes: filteredNodes,
      relations: filteredRelations,
      dataSources: filteredDataSources
    };
  }

  /**
   * 搜索节点
   */
  searchNodes(keyword: string, fields: ('label' | 'description' | 'type')[] = ['label']): GraphNode[] {
    const lowerKeyword = keyword.toLowerCase();
    return this.data.nodes.filter(node => {
      return fields.some(field => {
        const value = node[field];
        return value && value.toLowerCase().includes(lowerKeyword);
      });
    });
  }

  /**
   * 获取节点的上游节点（通过入边关系）
   */
  getUpstreamNodes(nodeId: NodeId, depth: number = 1): GraphNode[] {
    const visited = new Set<NodeId>();
    const result: GraphNode[] = [];

    const traverse = (currentNodeId: NodeId, currentDepth: number) => {
      if (currentDepth <= 0 || visited.has(currentNodeId)) return;
      visited.add(currentNodeId);

      const incomingRelations = this.getIncomingRelations(currentNodeId);
      for (const relation of incomingRelations) {
        const sourceNode = this.getNode(relation.sourceId);
        if (sourceNode && !result.some(n => n.id === sourceNode.id)) {
          result.push(sourceNode);
          traverse(sourceNode.id, currentDepth - 1);
        }
      }
    };

    traverse(nodeId, depth);
    return result;
  }

  /**
   * 获取节点的下游节点（通过出边关系）
   */
  getDownstreamNodes(nodeId: NodeId, depth: number = 1): GraphNode[] {
    const visited = new Set<NodeId>();
    const result: GraphNode[] = [];

    const traverse = (currentNodeId: NodeId, currentDepth: number) => {
      if (currentDepth <= 0 || visited.has(currentNodeId)) return;
      visited.add(currentNodeId);

      const outgoingRelations = this.getOutgoingRelations(currentNodeId);
      for (const relation of outgoingRelations) {
        const targetNode = this.getNode(relation.targetId);
        if (targetNode && !result.some(n => n.id === targetNode.id)) {
          result.push(targetNode);
          traverse(targetNode.id, currentDepth - 1);
        }
      }
    };

    traverse(nodeId, depth);
    return result;
  }

  /**
   * 获取以指定节点为中心的子图
   */
  getSubgraph(centerNodeId: NodeId, depth: number = 2): GraphData {
    const centerNode = this.getNode(centerNodeId);
    if (!centerNode) {
      return { nodes: [], relations: [], dataSources: [] };
    }

    const upstreamNodes = this.getUpstreamNodes(centerNodeId, depth);
    const downstreamNodes = this.getDownstreamNodes(centerNodeId, depth);
    const allNodes = [centerNode, ...upstreamNodes, ...downstreamNodes];
    const nodeIds = new Set(allNodes.map(node => node.id));

    const relations = this.data.relations.filter(relation => 
      nodeIds.has(relation.sourceId) && nodeIds.has(relation.targetId)
    );

    const dataSourceIds = new Set(allNodes.map(node => node.dataSourceId));
    const dataSources = this.data.dataSources.filter(ds => dataSourceIds.has(ds.id));

    return {
      nodes: allNodes,
      relations,
      dataSources
    };
  }

  /**
   * 检查图中是否存在环路
   */
  hasCycle(): boolean {
    const visited = new Set<NodeId>();
    const recursionStack = new Set<NodeId>();

    const dfs = (nodeId: NodeId): boolean => {
      visited.add(nodeId);
      recursionStack.add(nodeId);

      const outgoingRelations = this.getOutgoingRelations(nodeId);
      for (const relation of outgoingRelations) {
        const targetId = relation.targetId;
        if (!visited.has(targetId)) {
          if (dfs(targetId)) return true;
        } else if (recursionStack.has(targetId)) {
          return true;
        }
      }

      recursionStack.delete(nodeId);
      return false;
    };

    for (const node of this.data.nodes) {
      if (!visited.has(node.id)) {
        if (dfs(node.id)) return true;
      }
    }

    return false;
  }

  /**
   * 获取拓扑排序结果
   */
  getTopologicalSort(): NodeId[] {
    const visited = new Set<NodeId>();
    const stack: NodeId[] = [];

    const dfs = (nodeId: NodeId) => {
      visited.add(nodeId);
      const outgoingRelations = this.getOutgoingRelations(nodeId);
      for (const relation of outgoingRelations) {
        if (!visited.has(relation.targetId)) {
          dfs(relation.targetId);
        }
      }
      stack.push(nodeId);
    };

    for (const node of this.data.nodes) {
      if (!visited.has(node.id)) {
        dfs(node.id);
      }
    }

    return stack.reverse();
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
  }

  /**
   * 克隆图谱模型
   */
  clone(): GraphModel {
    return new GraphModel(JSON.parse(JSON.stringify(this.data)));
  }
}