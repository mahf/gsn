import { z } from 'zod';
import {
  GraphData,
  GraphNode,
  GraphRelation,
  DataSource,
  NodeId,
  RelationId,
  DataSourceId,
  SearchConfig,
  ExportConfig
} from '../types/core';

// Zod schemas for validation
const GraphNodeSchema = z.object({
  id: z.string(),
  type: z.string(),
  label: z.string(),
  description: z.string().optional(),
  properties: z.record(z.any()).optional(),
  position: z.object({
    x: z.number(),
    y: z.number()
  }).optional(),
  style: z.object({
    color: z.string().optional(),
    size: z.number().optional(),
    shape: z.string().optional(),
    icon: z.string().optional()
  }).optional(),
  dataSourceId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date()
});

const GraphRelationSchema = z.object({
  id: z.string(),
  type: z.string(),
  label: z.string().optional(),
  description: z.string().optional(),
  properties: z.record(z.any()).optional(),
  sourceId: z.string(),
  targetId: z.string(),
  style: z.object({
    color: z.string().optional(),
    width: z.number().optional(),
    style: z.string().optional(),
    arrow: z.boolean().optional()
  }).optional(),
  dataSourceId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date()
});

const DataSourceSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  description: z.string().optional(),
  config: z.record(z.any()).optional(),
  createdAt: z.date(),
  updatedAt: z.date()
});

const GraphDataSchema = z.object({
  nodes: z.array(GraphNodeSchema),
  relations: z.array(GraphRelationSchema),
  dataSources: z.array(DataSourceSchema)
});

/**
 * 图谱数据验证器
 */
export class GraphValidator {
  /**
   * 验证节点数据
   */
  static validateNode(node: unknown): GraphNode {
    return GraphNodeSchema.parse(node);
  }

  /**
   * 验证关系数据
   */
  static validateRelation(relation: unknown): GraphRelation {
    return GraphRelationSchema.parse(relation);
  }

  /**
   * 验证数据源
   */
  static validateDataSource(dataSource: unknown): DataSource {
    return DataSourceSchema.parse(dataSource);
  }

  /**
   * 验证图谱数据
   */
  static validateGraphData(data: unknown): GraphData {
    return GraphDataSchema.parse(data);
  }

  /**
   * 检查节点ID是否唯一
   */
  static checkNodeIdUniqueness(nodes: GraphNode[]): boolean {
    const ids = nodes.map(node => node.id);
    return ids.length === new Set(ids).size;
  }

  /**
   * 检查关系ID是否唯一
   */
  static checkRelationIdUniqueness(relations: GraphRelation[]): boolean {
    const ids = relations.map(relation => relation.id);
    return ids.length === new Set(ids).size;
  }

  /**
   * 检查关系引用的节点是否存在
   */
  static checkRelationReferences(nodes: GraphNode[], relations: GraphRelation[]): boolean {
    const nodeIds = new Set(nodes.map(node => node.id));
    return relations.every(relation => 
      nodeIds.has(relation.sourceId) && nodeIds.has(relation.targetId)
    );
  }

  /**
   * 验证图谱数据完整性
   */
  static validateIntegrity(data: GraphData): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    try {
      // 验证基本结构
      GraphDataSchema.parse(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        errors.push(...error.errors.map(e => `${e.path.join('.')}: ${e.message}`));
      }
    }

    // 检查ID唯一性
    if (!this.checkNodeIdUniqueness(data.nodes)) {
      errors.push('Node IDs are not unique');
    }

    if (!this.checkRelationIdUniqueness(data.relations)) {
      errors.push('Relation IDs are not unique');
    }

    // 检查关系引用
    if (!this.checkRelationReferences(data.nodes, data.relations)) {
      errors.push('Some relations reference non-existent nodes');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

/**
 * 图谱数据转换器
 */
export class GraphTransformer {
  /**
   * 转换为JSON格式
   */
  static toJSON(data: GraphData): string {
    return JSON.stringify(data, null, 2);
  }

  /**
   * 从JSON格式解析
   */
  static fromJSON(json: string): GraphData {
    const parsed = JSON.parse(json);
    return GraphValidator.validateGraphData(parsed);
  }

  /**
   * 转换为DOT格式（Graphviz）
   */
  static toDOT(data: GraphData): string {
    const lines: string[] = [];
    lines.push('digraph G {');
    lines.push('  rankdir=TB;');
    lines.push('  node [shape=box];');
    lines.push('');

    // 添加节点
    data.nodes.forEach(node => {
      const label = node.label.replace(/"/g, '\\"');
      const color = node.style?.color || 'lightblue';
      lines.push(`  "${node.id}" [label="${label}", fillcolor="${color}", style=filled];`);
    });

    lines.push('');

    // 添加关系
    data.relations.forEach(relation => {
      const label = relation.label ? ` [label="${relation.label.replace(/"/g, '\\"')}"]` : '';
      lines.push(`  "${relation.sourceId}" -> "${relation.targetId}"${label};`);
    });

    lines.push('}');
    return lines.join('\n');
  }

  /**
   * 转换为Mermaid格式
   */
  static toMermaid(data: GraphData): string {
    const lines: string[] = [];
    lines.push('graph TD');

    // 添加节点
    data.nodes.forEach(node => {
      const label = node.label.replace(/[\[\]]/g, '');
      lines.push(`  ${node.id}[${label}]`);
    });

    // 添加关系
    data.relations.forEach(relation => {
      const label = relation.label ? `|${relation.label}|` : '';
      lines.push(`  ${relation.sourceId} -->${label} ${relation.targetId}`);
    });

    return lines.join('\n');
  }

  /**
   * 转换为CSV格式
   */
  static toCSV(data: GraphData): { nodes: string; relations: string } {
    // 节点CSV
    const nodeHeaders = ['id', 'type', 'label', 'description', 'dataSourceId', 'createdAt', 'updatedAt'];
    const nodeRows = data.nodes.map(node => [
      node.id,
      node.type,
      `"${node.label.replace(/"/g, '""')}"`,
      `"${(node.description || '').replace(/"/g, '""')}"`,
      node.dataSourceId,
      node.createdAt.toISOString(),
      node.updatedAt.toISOString()
    ]);
    const nodesCSV = [nodeHeaders, ...nodeRows].map(row => row.join(',')).join('\n');

    // 关系CSV
    const relationHeaders = ['id', 'type', 'label', 'description', 'sourceId', 'targetId', 'dataSourceId', 'createdAt', 'updatedAt'];
    const relationRows = data.relations.map(relation => [
      relation.id,
      relation.type,
      `"${(relation.label || '').replace(/"/g, '""')}"`,
      `"${(relation.description || '').replace(/"/g, '""')}"`,
      relation.sourceId,
      relation.targetId,
      relation.dataSourceId,
      relation.createdAt.toISOString(),
      relation.updatedAt.toISOString()
    ]);
    const relationsCSV = [relationHeaders, ...relationRows].map(row => row.join(',')).join('\n');

    return {
      nodes: nodesCSV,
      relations: relationsCSV
    };
  }

  /**
   * 从CSV格式解析
   */
  static fromCSV(nodesCSV: string, relationsCSV: string): GraphData {
    // 解析节点
    const nodeLines = nodesCSV.split('\n').filter(line => line.trim());
    const nodeHeaders = nodeLines[0].split(',');
    const nodes: GraphNode[] = nodeLines.slice(1).map(line => {
      const values = this.parseCSVLine(line);
      return {
        id: values[0],
        type: values[1],
        label: values[2],
        description: values[3] || undefined,
        dataSourceId: values[4],
        createdAt: new Date(values[5]),
        updatedAt: new Date(values[6])
      };
    });

    // 解析关系
    const relationLines = relationsCSV.split('\n').filter(line => line.trim());
    const relationHeaders = relationLines[0].split(',');
    const relations: GraphRelation[] = relationLines.slice(1).map(line => {
      const values = this.parseCSVLine(line);
      return {
        id: values[0],
        type: values[1],
        label: values[2] || undefined,
        description: values[3] || undefined,
        sourceId: values[4],
        targetId: values[5],
        dataSourceId: values[6],
        createdAt: new Date(values[7]),
        updatedAt: new Date(values[8])
      };
    });

    return {
      nodes,
      relations,
      dataSources: []
    };
  }

  /**
   * 解析CSV行
   */
  private static parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++; // 跳过下一个引号
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current);
    return result;
  }
}

/**
 * 图谱搜索器
 */
export class GraphSearcher {
  /**
   * 搜索节点
   */
  static searchNodes(
    nodes: GraphNode[],
    query: string,
    config: SearchConfig = {}
  ): GraphNode[] {
    const {
      caseSensitive = false,
      wholeWord = false,
      useRegex = false,
      searchFields = ['label', 'description'],
      maxResults = 100
    } = config;

    if (!query.trim()) return [];

    let searchPattern: RegExp;
    try {
      if (useRegex) {
        searchPattern = new RegExp(query, caseSensitive ? 'g' : 'gi');
      } else {
        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const pattern = wholeWord ? `\\b${escapedQuery}\\b` : escapedQuery;
        searchPattern = new RegExp(pattern, caseSensitive ? 'g' : 'gi');
      }
    } catch {
      // 如果正则表达式无效，使用简单字符串匹配
      const normalizedQuery = caseSensitive ? query : query.toLowerCase();
      return nodes.filter(node => {
        return searchFields.some(field => {
          const value = node[field as keyof GraphNode];
          if (typeof value !== 'string') return false;
          const normalizedValue = caseSensitive ? value : value.toLowerCase();
          return normalizedValue.includes(normalizedQuery);
        });
      }).slice(0, maxResults);
    }

    return nodes.filter(node => {
      return searchFields.some(field => {
        const value = node[field as keyof GraphNode];
        return typeof value === 'string' && searchPattern.test(value);
      });
    }).slice(0, maxResults);
  }

  /**
   * 搜索关系
   */
  static searchRelations(
    relations: GraphRelation[],
    query: string,
    config: SearchConfig = {}
  ): GraphRelation[] {
    const {
      caseSensitive = false,
      wholeWord = false,
      useRegex = false,
      searchFields = ['label', 'description'],
      maxResults = 100
    } = config;

    if (!query.trim()) return [];

    let searchPattern: RegExp;
    try {
      if (useRegex) {
        searchPattern = new RegExp(query, caseSensitive ? 'g' : 'gi');
      } else {
        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const pattern = wholeWord ? `\\b${escapedQuery}\\b` : escapedQuery;
        searchPattern = new RegExp(pattern, caseSensitive ? 'g' : 'gi');
      }
    } catch {
      // 如果正则表达式无效，使用简单字符串匹配
      const normalizedQuery = caseSensitive ? query : query.toLowerCase();
      return relations.filter(relation => {
        return searchFields.some(field => {
          const value = relation[field as keyof GraphRelation];
          if (typeof value !== 'string') return false;
          const normalizedValue = caseSensitive ? value : value.toLowerCase();
          return normalizedValue.includes(normalizedQuery);
        });
      }).slice(0, maxResults);
    }

    return relations.filter(relation => {
      return searchFields.some(field => {
        const value = relation[field as keyof GraphRelation];
        return typeof value === 'string' && searchPattern.test(value);
      });
    }).slice(0, maxResults);
  }

  /**
   * 全文搜索
   */
  static fullTextSearch(
    data: GraphData,
    query: string,
    config: SearchConfig = {}
  ): { nodes: GraphNode[]; relations: GraphRelation[] } {
    return {
      nodes: this.searchNodes(data.nodes, query, config),
      relations: this.searchRelations(data.relations, query, config)
    };
  }
}

/**
 * 图谱统计器
 */
export class GraphStatistics {
  /**
   * 计算基本统计信息
   */
  static getBasicStats(data: GraphData) {
    return {
      nodeCount: data.nodes.length,
      relationCount: data.relations.length,
      dataSourceCount: data.dataSources.length,
      nodeTypes: this.getNodeTypes(data.nodes),
      relationTypes: this.getRelationTypes(data.relations)
    };
  }

  /**
   * 获取节点类型统计
   */
  static getNodeTypes(nodes: GraphNode[]) {
    const types = new Map<string, number>();
    nodes.forEach(node => {
      types.set(node.type, (types.get(node.type) || 0) + 1);
    });
    return Object.fromEntries(types);
  }

  /**
   * 获取关系类型统计
   */
  static getRelationTypes(relations: GraphRelation[]) {
    const types = new Map<string, number>();
    relations.forEach(relation => {
      types.set(relation.type, (types.get(relation.type) || 0) + 1);
    });
    return Object.fromEntries(types);
  }

  /**
   * 计算节点度数
   */
  static getNodeDegrees(data: GraphData) {
    const degrees = new Map<NodeId, { in: number; out: number; total: number }>();
    
    // 初始化
    data.nodes.forEach(node => {
      degrees.set(node.id, { in: 0, out: 0, total: 0 });
    });
    
    // 计算度数
    data.relations.forEach(relation => {
      const sourceDegree = degrees.get(relation.sourceId);
      const targetDegree = degrees.get(relation.targetId);
      
      if (sourceDegree) {
        sourceDegree.out++;
        sourceDegree.total++;
      }
      
      if (targetDegree) {
        targetDegree.in++;
        targetDegree.total++;
      }
    });
    
    return Object.fromEntries(degrees);
  }

  /**
   * 查找连通分量
   */
  static getConnectedComponents(data: GraphData): NodeId[][] {
    const visited = new Set<NodeId>();
    const components: NodeId[][] = [];
    
    // 构建邻接表
    const adjacencyList = new Map<NodeId, NodeId[]>();
    data.nodes.forEach(node => {
      adjacencyList.set(node.id, []);
    });
    
    data.relations.forEach(relation => {
      const sourceNeighbors = adjacencyList.get(relation.sourceId) || [];
      const targetNeighbors = adjacencyList.get(relation.targetId) || [];
      
      sourceNeighbors.push(relation.targetId);
      targetNeighbors.push(relation.sourceId);
    });
    
    // DFS查找连通分量
    const dfs = (nodeId: NodeId, component: NodeId[]) => {
      visited.add(nodeId);
      component.push(nodeId);
      
      const neighbors = adjacencyList.get(nodeId) || [];
      neighbors.forEach(neighborId => {
        if (!visited.has(neighborId)) {
          dfs(neighborId, component);
        }
      });
    };
    
    data.nodes.forEach(node => {
      if (!visited.has(node.id)) {
        const component: NodeId[] = [];
        dfs(node.id, component);
        components.push(component);
      }
    });
    
    return components;
  }

  /**
   * 计算图的密度
   */
  static getGraphDensity(data: GraphData): number {
    const nodeCount = data.nodes.length;
    const relationCount = data.relations.length;
    
    if (nodeCount <= 1) return 0;
    
    const maxPossibleRelations = nodeCount * (nodeCount - 1);
    return relationCount / maxPossibleRelations;
  }
}

/**
 * 颜色工具
 */
export class ColorUtils {
  /**
   * 生成随机颜色
   */
  static randomColor(): string {
    return `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`;
  }

  /**
   * 根据字符串生成一致的颜色
   */
  static stringToColor(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const color = (hash & 0x00FFFFFF).toString(16).toUpperCase();
    return `#${'00000'.substring(0, 6 - color.length)}${color}`;
  }

  /**
   * 调整颜色亮度
   */
  static adjustBrightness(color: string, amount: number): string {
    const hex = color.replace('#', '');
    const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
    const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
    const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
    
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  /**
   * 获取对比色
   */
  static getContrastColor(color: string): string {
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    // 计算亮度
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    
    return brightness > 128 ? '#000000' : '#FFFFFF';
  }
}

/**
 * 图谱导出器
 */
export class GraphExporter {
  /**
   * 导出为SVG
   */
  static toSVG(data: GraphData, config: ExportConfig = {}): string {
    const {
      width = 800,
      height = 600,
      nodeRadius = 20,
      fontSize = 12,
      showLabels = true
    } = config;

    const svg: string[] = [];
    svg.push(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`);
    svg.push('<defs>');
    svg.push('<marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">');
    svg.push('<polygon points="0 0, 10 3.5, 0 7" fill="#666" />');
    svg.push('</marker>');
    svg.push('</defs>');

    // 绘制关系
    data.relations.forEach(relation => {
      const sourceNode = data.nodes.find(n => n.id === relation.sourceId);
      const targetNode = data.nodes.find(n => n.id === relation.targetId);
      
      if (sourceNode && targetNode) {
        const x1 = sourceNode.position?.x || Math.random() * width;
        const y1 = sourceNode.position?.y || Math.random() * height;
        const x2 = targetNode.position?.x || Math.random() * width;
        const y2 = targetNode.position?.y || Math.random() * height;
        
        const color = relation.style?.color || '#666';
        const strokeWidth = relation.style?.width || 2;
        
        svg.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${strokeWidth}" marker-end="url(#arrowhead)" />`);
        
        if (showLabels && relation.label) {
          const midX = (x1 + x2) / 2;
          const midY = (y1 + y2) / 2;
          svg.push(`<text x="${midX}" y="${midY}" font-size="${fontSize - 2}" text-anchor="middle" fill="${color}">${relation.label}</text>`);
        }
      }
    });

    // 绘制节点
    data.nodes.forEach(node => {
      const x = node.position?.x || Math.random() * width;
      const y = node.position?.y || Math.random() * height;
      const color = node.style?.color || ColorUtils.stringToColor(node.type);
      const radius = node.style?.size || nodeRadius;
      
      svg.push(`<circle cx="${x}" cy="${y}" r="${radius}" fill="${color}" stroke="#fff" stroke-width="2" />`);
      
      if (showLabels) {
        svg.push(`<text x="${x}" y="${y + radius + fontSize + 5}" font-size="${fontSize}" text-anchor="middle" fill="#333">${node.label}</text>`);
      }
    });

    svg.push('</svg>');
    return svg.join('\n');
  }
}

/**
 * 通用工具函数
 */

/**
 * 防抖函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * 节流函数
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, wait);
    }
  };
}

/**
 * 深拷贝函数
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (obj instanceof Date) {
    return new Date(obj.getTime()) as T;
  }
  
  if (obj instanceof Array) {
    return obj.map(item => deepClone(item)) as T;
  }
  
  if (typeof obj === 'object') {
    const cloned = {} as T;
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        cloned[key] = deepClone(obj[key]);
      }
    }
    return cloned;
  }
  
  return obj;
}