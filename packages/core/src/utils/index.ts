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
} from '../types';

/**
 * 数据验证工具
 */
export class GraphValidator {
  /**
   * 验证图谱数据的完整性
   */
  static validateGraphData(data: GraphData): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // 验证节点
    const nodeIds = new Set<NodeId>();
    data.nodes.forEach((node, index) => {
      if (!node.id) {
        errors.push(`节点 ${index} 缺少 id`);
      } else if (nodeIds.has(node.id)) {
        errors.push(`节点 id "${node.id}" 重复`);
      } else {
        nodeIds.add(node.id);
      }

      if (!node.label) {
        errors.push(`节点 "${node.id}" 缺少 label`);
      }

      if (!node.dataSourceId) {
        errors.push(`节点 "${node.id}" 缺少 dataSourceId`);
      }

      if (!node.type) {
        errors.push(`节点 "${node.id}" 缺少 type`);
      }
    });

    // 验证数据源
    const dataSourceIds = new Set<DataSourceId>();
    data.dataSources.forEach((dataSource, index) => {
      if (!dataSource.id) {
        errors.push(`数据源 ${index} 缺少 id`);
      } else if (dataSourceIds.has(dataSource.id)) {
        errors.push(`数据源 id "${dataSource.id}" 重复`);
      } else {
        dataSourceIds.add(dataSource.id);
      }

      if (!dataSource.name) {
        errors.push(`数据源 "${dataSource.id}" 缺少 name`);
      }
    });

    // 验证关系
    const relationIds = new Set<RelationId>();
    data.relations.forEach((relation, index) => {
      if (!relation.id) {
        errors.push(`关系 ${index} 缺少 id`);
      } else if (relationIds.has(relation.id)) {
        errors.push(`关系 id "${relation.id}" 重复`);
      } else {
        relationIds.add(relation.id);
      }

      if (!relation.name) {
        errors.push(`关系 "${relation.id}" 缺少 name`);
      }

      if (!relation.sourceId) {
        errors.push(`关系 "${relation.id}" 缺少 sourceId`);
      } else if (!nodeIds.has(relation.sourceId)) {
        errors.push(`关系 "${relation.id}" 的 sourceId "${relation.sourceId}" 对应的节点不存在`);
      }

      if (!relation.targetId) {
        errors.push(`关系 "${relation.id}" 缺少 targetId`);
      } else if (!nodeIds.has(relation.targetId)) {
        errors.push(`关系 "${relation.id}" 的 targetId "${relation.targetId}" 对应的节点不存在`);
      }

      if (!relation.type) {
        errors.push(`关系 "${relation.id}" 缺少 type`);
      }
    });

    // 验证节点的数据源引用
    data.nodes.forEach(node => {
      if (!dataSourceIds.has(node.dataSourceId)) {
        errors.push(`节点 "${node.id}" 的 dataSourceId "${node.dataSourceId}" 对应的数据源不存在`);
      }
    });

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * 验证节点数据
   */
  static validateNode(node: Partial<GraphNode>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!node.label) {
      errors.push('节点缺少 label');
    }

    if (!node.dataSourceId) {
      errors.push('节点缺少 dataSourceId');
    }

    if (!node.type) {
      errors.push('节点缺少 type');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * 验证关系数据
   */
  static validateRelation(relation: Partial<GraphRelation>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!relation.name) {
      errors.push('关系缺少 name');
    }

    if (!relation.sourceId) {
      errors.push('关系缺少 sourceId');
    }

    if (!relation.targetId) {
      errors.push('关系缺少 targetId');
    }

    if (!relation.type) {
      errors.push('关系缺少 type');
    }

    if (relation.sourceId === relation.targetId) {
      errors.push('关系的源节点和目标节点不能相同');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * 验证数据源数据
   */
  static validateDataSource(dataSource: Partial<DataSource>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!dataSource.name) {
      errors.push('数据源缺少 name');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

/**
 * 数据转换工具
 */
export class GraphTransformer {
  /**
   * 将图谱数据转换为JSON字符串
   */
  static toJSON(data: GraphData, pretty: boolean = false): string {
    return JSON.stringify(data, null, pretty ? 2 : 0);
  }

  /**
   * 从JSON字符串解析图谱数据
   */
  static fromJSON(json: string): GraphData {
    try {
      const data = JSON.parse(json);
      const validation = GraphValidator.validateGraphData(data);
      if (!validation.valid) {
        throw new Error(`数据验证失败: ${validation.errors.join(', ')}`);
      }
      return data;
    } catch (error) {
      throw new Error(`JSON解析失败: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * 转换为DOT格式（Graphviz）
   */
  static toDOT(data: GraphData): string {
    const lines: string[] = [];
    lines.push('digraph G {');
    lines.push('  rankdir=LR;');
    lines.push('  node [shape=box];');
    lines.push('');

    // 添加节点
    data.nodes.forEach(node => {
      const label = node.label.replace(/"/g, '\\"');
      const color = node.style?.color || '#lightblue';
      lines.push(`  "${node.id}" [label="${label}", fillcolor="${color}", style=filled];`);
    });

    lines.push('');

    // 添加关系
    data.relations.forEach(relation => {
      const label = relation.name.replace(/"/g, '\\"');
      lines.push(`  "${relation.sourceId}" -> "${relation.targetId}" [label="${label}"];`);
    });

    lines.push('}');
    return lines.join('\n');
  }

  /**
   * 转换为Mermaid格式
   */
  static toMermaid(data: GraphData): string {
    const lines: string[] = [];
    lines.push('graph LR');
    lines.push('');

    // 添加节点定义
    data.nodes.forEach(node => {
      const label = node.label.replace(/[\[\]]/g, '');
      lines.push(`  ${node.id}["${label}"]`);
    });

    lines.push('');

    // 添加关系
    data.relations.forEach(relation => {
      const label = relation.name;
      lines.push(`  ${relation.sourceId} -->|${label}| ${relation.targetId}`);
    });

    return lines.join('\n');
  }

  /**
   * 转换为CSV格式（节点和关系分别导出）
   */
  static toCSV(data: GraphData): { nodes: string; relations: string } {
    // 节点CSV
    const nodeHeaders = ['id', 'label', 'description', 'type', 'dataSourceId'];
    const nodeRows = data.nodes.map(node => [
      node.id,
      node.label,
      node.description || '',
      node.type,
      node.dataSourceId
    ]);
    const nodesCSV = [nodeHeaders, ...nodeRows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    // 关系CSV
    const relationHeaders = ['id', 'name', 'type', 'sourceId', 'targetId', 'description'];
    const relationRows = data.relations.map(relation => [
      relation.id,
      relation.name,
      relation.type,
      relation.sourceId,
      relation.targetId,
      relation.description || ''
    ]);
    const relationsCSV = [relationHeaders, ...relationRows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    return {
      nodes: nodesCSV,
      relations: relationsCSV
    };
  }
}

/**
 * 搜索工具
 */
export class GraphSearcher {
  /**
   * 搜索节点
   */
  static searchNodes(data: GraphData, config: SearchConfig): GraphNode[] {
    const { keyword, fields = ['label'], caseSensitive = false } = config;
    const searchKeyword = caseSensitive ? keyword : keyword.toLowerCase();

    return data.nodes.filter(node => {
      return fields.some(field => {
        const value = node[field];
        if (!value) return false;
        
        const searchValue = caseSensitive ? value : value.toLowerCase();
        return searchValue.includes(searchKeyword);
      });
    });
  }

  /**
   * 搜索关系
   */
  static searchRelations(data: GraphData, keyword: string, caseSensitive: boolean = false): GraphRelation[] {
    const searchKeyword = caseSensitive ? keyword : keyword.toLowerCase();

    return data.relations.filter(relation => {
      const searchFields = [relation.name, relation.description || '', relation.type];
      return searchFields.some(field => {
        const searchValue = caseSensitive ? field : field.toLowerCase();
        return searchValue.includes(searchKeyword);
      });
    });
  }

  /**
   * 高亮搜索结果
   */
  static highlightSearchResults(
    text: string,
    keyword: string,
    caseSensitive: boolean = false
  ): string {
    if (!keyword) return text;

    const flags = caseSensitive ? 'g' : 'gi';
    const regex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags);
    
    return text.replace(regex, match => `<mark>${match}</mark>`);
  }
}

/**
 * 统计工具
 */
export class GraphStatistics {
  /**
   * 获取图谱基本统计信息
   */
  static getBasicStats(data: GraphData): {
    nodeCount: number;
    relationCount: number;
    dataSourceCount: number;
    nodeTypes: Record<string, number>;
    relationTypes: Record<string, number>;
    avgDegree: number;
    maxDegree: number;
    minDegree: number;
  } {
    const nodeCount = data.nodes.length;
    const relationCount = data.relations.length;
    const dataSourceCount = data.dataSources.length;

    // 统计节点类型
    const nodeTypes: Record<string, number> = {};
    data.nodes.forEach(node => {
      nodeTypes[node.type] = (nodeTypes[node.type] || 0) + 1;
    });

    // 统计关系类型
    const relationTypes: Record<string, number> = {};
    data.relations.forEach(relation => {
      relationTypes[relation.type] = (relationTypes[relation.type] || 0) + 1;
    });

    // 计算节点度数
    const degrees: Record<NodeId, number> = {};
    data.nodes.forEach(node => {
      degrees[node.id] = 0;
    });

    data.relations.forEach(relation => {
      degrees[relation.sourceId] = (degrees[relation.sourceId] || 0) + 1;
      degrees[relation.targetId] = (degrees[relation.targetId] || 0) + 1;
    });

    const degreeValues = Object.values(degrees);
    const avgDegree = degreeValues.length > 0 ? degreeValues.reduce((a, b) => a + b, 0) / degreeValues.length : 0;
    const maxDegree = degreeValues.length > 0 ? Math.max(...degreeValues) : 0;
    const minDegree = degreeValues.length > 0 ? Math.min(...degreeValues) : 0;

    return {
      nodeCount,
      relationCount,
      dataSourceCount,
      nodeTypes,
      relationTypes,
      avgDegree,
      maxDegree,
      minDegree
    };
  }

  /**
   * 获取数据源统计信息
   */
  static getDataSourceStats(data: GraphData): Record<DataSourceId, {
    nodeCount: number;
    relationCount: number;
    nodeTypes: Record<string, number>;
  }> {
    const stats: Record<DataSourceId, {
      nodeCount: number;
      relationCount: number;
      nodeTypes: Record<string, number>;
    }> = {};

    // 初始化统计
    data.dataSources.forEach(ds => {
      stats[ds.id] = {
        nodeCount: 0,
        relationCount: 0,
        nodeTypes: {}
      };
    });

    // 统计节点
    data.nodes.forEach(node => {
      const dsStats = stats[node.dataSourceId];
      if (dsStats) {
        dsStats.nodeCount++;
        dsStats.nodeTypes[node.type] = (dsStats.nodeTypes[node.type] || 0) + 1;
      }
    });

    // 统计关系（关系归属于源节点的数据源）
    data.relations.forEach(relation => {
      const sourceNode = data.nodes.find(n => n.id === relation.sourceId);
      if (sourceNode) {
        const dsStats = stats[sourceNode.dataSourceId];
        if (dsStats) {
          dsStats.relationCount++;
        }
      }
    });

    return stats;
  }
}

/**
 * 颜色工具
 */
export class ColorUtils {
  /**
   * 生成数据源颜色调色板
   */
  static generateDataSourceColors(dataSourceIds: DataSourceId[]): Record<DataSourceId, string> {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
      '#F8C471', '#82E0AA', '#F1948A', '#85C1E9', '#D7BDE2'
    ];

    const colorMap: Record<DataSourceId, string> = {};
    dataSourceIds.forEach((id, index) => {
      colorMap[id] = colors[index % colors.length];
    });

    return colorMap;
  }

  /**
   * 根据类型生成节点颜色
   */
  static generateNodeTypeColors(nodeTypes: string[]): Record<string, string> {
    const colors = [
      '#FF9999', '#66B2FF', '#99FF99', '#FFCC99', '#FF99CC',
      '#99CCFF', '#FFB366', '#B3B3FF', '#99FFB3', '#FFD700'
    ];

    const colorMap: Record<string, string> = {};
    nodeTypes.forEach((type, index) => {
      colorMap[type] = colors[index % colors.length];
    });

    return colorMap;
  }

  /**
   * 将十六进制颜色转换为RGB
   */
  static hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }

  /**
   * 将RGB颜色转换为十六进制
   */
  static rgbToHex(r: number, g: number, b: number): string {
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  /**
   * 调整颜色亮度
   */
  static adjustBrightness(hex: string, percent: number): string {
    const rgb = this.hexToRgb(hex);
    if (!rgb) return hex;

    const adjust = (value: number) => {
      const adjusted = Math.round(value * (1 + percent / 100));
      return Math.max(0, Math.min(255, adjusted));
    };

    return this.rgbToHex(adjust(rgb.r), adjust(rgb.g), adjust(rgb.b));
  }
}

/**
 * 导出工具
 */
export class GraphExporter {
  /**
   * 导出为SVG
   */
  static toSVG(data: GraphData, config: ExportConfig): string {
    // 这里是一个简化的SVG导出实现
    // 实际项目中需要根据布局结果生成完整的SVG
    const { backgroundColor = '#ffffff' } = config;
    
    const svg = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" style="background-color: ${backgroundColor}">`,
      '  <!-- 这里需要根据实际布局结果生成SVG内容 -->',
      '  <text x="400" y="300" text-anchor="middle" font-family="Arial" font-size="16">',
      '    图谱SVG导出功能需要结合布局引擎实现',
      '  </text>',
      '</svg>'
    ];

    return svg.join('\n');
  }

  /**
   * 导出配置验证
   */
  static validateExportConfig(config: ExportConfig): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!['svg', 'png', 'json'].includes(config.format)) {
      errors.push('不支持的导出格式');
    }

    if (config.format === 'png' && config.quality && (config.quality < 0 || config.quality > 1)) {
      errors.push('PNG质量参数必须在0-1之间');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

/**
 * 防抖函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }
    
    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
}

/**
 * 节流函数
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let lastTime = 0;
  
  return (...args: Parameters<T>) => {
    const now = Date.now();
    
    if (now - lastTime >= wait) {
      lastTime = now;
      func(...args);
    }
  };
}

/**
 * 深度克隆对象
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (obj instanceof Date) {
    return new Date(obj.getTime()) as unknown as T;
  }
  
  if (obj instanceof Array) {
    return obj.map(item => deepClone(item)) as unknown as T;
  }
  
  if (typeof obj === 'object') {
    const cloned = {} as T;
    Object.keys(obj).forEach(key => {
      (cloned as any)[key] = deepClone((obj as any)[key]);
    });
    return cloned;
  }
  
  return obj;
}