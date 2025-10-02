import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  GraphData,
  GraphNode,
  GraphRelation,
  LayoutConfig,
  ViewConfig,
  GraphFilter,
  SearchConfig,
  LayoutResult,
  NodeId,
  RelationId,
  DataSourceId
} from '../types/core';
import { GraphModel } from '../models/GraphModel';
import { GraphLayoutEngine } from '../layout/GraphLayoutEngine';

/**
 * 图谱数据管理Hook
 */
export function useGraphData(initialData?: GraphData) {
  const [data, setData] = useState<GraphData>(initialData || {
    nodes: [],
    relations: [],
    dataSources: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const modelRef = useRef<GraphModel>();
  
  // 初始化模型
  useEffect(() => {
    modelRef.current = new GraphModel(data);
  }, []);
  
  // 添加节点
  const addNode = useCallback((node: Omit<GraphNode, 'id'>) => {
    if (!modelRef.current) return;
    
    try {
      const newNode = modelRef.current.addNode(node);
      setData(modelRef.current.getData());
      return newNode;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add node');
    }
  }, []);
  
  // 更新节点
  const updateNode = useCallback((id: NodeId, updates: Partial<GraphNode>) => {
    if (!modelRef.current) return;
    
    try {
      const updated = modelRef.current.updateNode(id, updates);
      setData(modelRef.current.getData());
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update node');
    }
  }, []);
  
  // 删除节点
  const deleteNode = useCallback((id: NodeId) => {
    if (!modelRef.current) return;
    
    try {
      modelRef.current.deleteNode(id);
      setData(modelRef.current.getData());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete node');
    }
  }, []);
  
  // 添加关系
  const addRelation = useCallback((relation: Omit<GraphRelation, 'id'>) => {
    if (!modelRef.current) return;
    
    try {
      const newRelation = modelRef.current.addRelation(relation);
      setData(modelRef.current.getData());
      return newRelation;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add relation');
    }
  }, []);
  
  // 更新关系
  const updateRelation = useCallback((id: RelationId, updates: Partial<GraphRelation>) => {
    if (!modelRef.current) return;
    
    try {
      const updated = modelRef.current.updateRelation(id, updates);
      setData(modelRef.current.getData());
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update relation');
    }
  }, []);
  
  // 删除关系
  const deleteRelation = useCallback((id: RelationId) => {
    if (!modelRef.current) return;
    
    try {
      modelRef.current.deleteRelation(id);
      setData(modelRef.current.getData());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete relation');
    }
  }, []);
  
  // 批量更新数据
  const updateData = useCallback((newData: GraphData) => {
    setLoading(true);
    try {
      modelRef.current = new GraphModel(newData);
      setData(newData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update data');
    } finally {
      setLoading(false);
    }
  }, []);
  
  // 清空错误
  const clearError = useCallback(() => {
    setError(null);
  }, []);
  
  return {
    data,
    loading,
    error,
    addNode,
    updateNode,
    deleteNode,
    addRelation,
    updateRelation,
    deleteRelation,
    updateData,
    clearError
  };
}

/**
 * 图谱布局Hook
 */
export function useGraphLayout(data: GraphData, config?: Partial<LayoutConfig>) {
  const [layout, setLayout] = useState<LayoutResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const engineRef = useRef<GraphLayoutEngine>();
  
  // 初始化布局引擎
  useEffect(() => {
    engineRef.current = new GraphLayoutEngine(config);
  }, [config]);
  
  // 计算布局
  const calculateLayout = useCallback(async () => {
    if (!engineRef.current || !data.nodes.length) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // 使用 setTimeout 模拟异步计算，避免阻塞UI
      const result = await new Promise<LayoutResult>((resolve) => {
        setTimeout(() => {
          resolve(engineRef.current!.calculateLayout(data));
        }, 0);
      });
      
      setLayout(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate layout');
    } finally {
      setLoading(false);
    }
  }, [data]);
  
  // 更新配置
  const updateConfig = useCallback((newConfig: Partial<LayoutConfig>) => {
    if (engineRef.current) {
      engineRef.current.updateConfig(newConfig);
    }
  }, []);
  
  // 自动计算布局
  useEffect(() => {
    calculateLayout();
  }, [calculateLayout]);
  
  return {
    layout,
    loading,
    error,
    calculateLayout,
    updateConfig
  };
}

/**
 * 图谱视图配置Hook
 */
export function useGraphView(initialConfig?: Partial<ViewConfig>) {
  const [config, setConfig] = useState<ViewConfig>({
    showLabels: true,
    showRelationLabels: false,
    nodeSize: 'medium',
    relationWidth: 'thin',
    colorScheme: 'default',
    theme: 'light',
    enableZoom: true,
    enablePan: true,
    enableSelection: true,
    enableHover: true,
    animationDuration: 300,
    ...initialConfig
  });
  
  const updateConfig = useCallback((updates: Partial<ViewConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  }, []);
  
  const resetConfig = useCallback(() => {
    setConfig({
      showLabels: true,
      showRelationLabels: false,
      nodeSize: 'medium',
      relationWidth: 'thin',
      colorScheme: 'default',
      theme: 'light',
      enableZoom: true,
      enablePan: true,
      enableSelection: true,
      enableHover: true,
      animationDuration: 300,
      ...initialConfig
    });
  }, [initialConfig]);
  
  return {
    config,
    updateConfig,
    resetConfig
  };
}

/**
 * 图谱搜索Hook
 */
export function useGraphSearch(data: GraphData, config?: Partial<SearchConfig>) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{
    nodes: GraphNode[];
    relations: GraphRelation[];
  }>({ nodes: [], relations: [] });
  const [loading, setLoading] = useState(false);
  
  const searchConfig: SearchConfig = useMemo(() => ({
    caseSensitive: false,
    wholeWord: false,
    useRegex: false,
    searchFields: ['label', 'description'],
    maxResults: 100,
    ...config
  }), [config]);
  
  // 执行搜索
  const search = useCallback(async (searchQuery: string) => {
    setQuery(searchQuery);
    
    if (!searchQuery.trim()) {
      setResults({ nodes: [], relations: [] });
      return;
    }
    
    setLoading(true);
    
    try {
      // 模拟异步搜索
      const result = await new Promise<{ nodes: GraphNode[]; relations: GraphRelation[] }>((resolve) => {
        setTimeout(() => {
          const { caseSensitive, wholeWord, useRegex, searchFields, maxResults } = searchConfig;
          
          let searchPattern: RegExp;
          if (useRegex) {
            searchPattern = new RegExp(searchQuery, caseSensitive ? 'g' : 'gi');
          } else {
            const escapedQuery = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const pattern = wholeWord ? `\\b${escapedQuery}\\b` : escapedQuery;
            searchPattern = new RegExp(pattern, caseSensitive ? 'g' : 'gi');
          }
          
          // 搜索节点
          const matchedNodes = data.nodes.filter(node => {
            return searchFields.some(field => {
              const value = node[field as keyof GraphNode];
              return typeof value === 'string' && searchPattern.test(value);
            });
          }).slice(0, maxResults);
          
          // 搜索关系
          const matchedRelations = data.relations.filter(relation => {
            return searchFields.some(field => {
              const value = relation[field as keyof GraphRelation];
              return typeof value === 'string' && searchPattern.test(value);
            });
          }).slice(0, maxResults);
          
          resolve({ nodes: matchedNodes, relations: matchedRelations });
        }, 100);
      });
      
      setResults(result);
    } catch (err) {
      console.error('Search failed:', err);
      setResults({ nodes: [], relations: [] });
    } finally {
      setLoading(false);
    }
  }, [data, searchConfig]);
  
  // 清空搜索
  const clearSearch = useCallback(() => {
    setQuery('');
    setResults({ nodes: [], relations: [] });
  }, []);
  
  // 自动搜索
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      search(query);
    }, 300);
    
    return () => clearTimeout(timeoutId);
  }, [query, search]);
  
  return {
    query,
    results,
    loading,
    search,
    setQuery,
    clearSearch
  };
}

/**
 * 图谱过滤Hook
 */
export function useGraphFilter(data: GraphData) {
  const [filters, setFilters] = useState<GraphFilter[]>([]);
  const [filteredData, setFilteredData] = useState<GraphData>(data);
  
  // 应用过滤器
  const applyFilters = useCallback(() => {
    if (filters.length === 0) {
      setFilteredData(data);
      return;
    }
    
    const filteredNodes = data.nodes.filter(node => {
      return filters.every(filter => {
        switch (filter.type) {
          case 'nodeType':
            return filter.values.includes(node.type);
          case 'dataSource':
            return filter.values.includes(node.dataSourceId);
          case 'property':
            const value = node.properties?.[filter.property!];
            return value !== undefined && filter.values.includes(String(value));
          default:
            return true;
        }
      });
    });
    
    const nodeIds = new Set(filteredNodes.map(node => node.id));
    const filteredRelations = data.relations.filter(relation => {
      return nodeIds.has(relation.sourceId) && nodeIds.has(relation.targetId);
    });
    
    setFilteredData({
      nodes: filteredNodes,
      relations: filteredRelations,
      dataSources: data.dataSources
    });
  }, [data, filters]);
  
  // 添加过滤器
  const addFilter = useCallback((filter: GraphFilter) => {
    setFilters(prev => [...prev, filter]);
  }, []);
  
  // 移除过滤器
  const removeFilter = useCallback((index: number) => {
    setFilters(prev => prev.filter((_, i) => i !== index));
  }, []);
  
  // 更新过滤器
  const updateFilter = useCallback((index: number, filter: GraphFilter) => {
    setFilters(prev => prev.map((f, i) => i === index ? filter : f));
  }, []);
  
  // 清空过滤器
  const clearFilters = useCallback(() => {
    setFilters([]);
  }, []);
  
  // 自动应用过滤器
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);
  
  return {
    filters,
    filteredData,
    addFilter,
    removeFilter,
    updateFilter,
    clearFilters
  };
}

/**
 * 图谱交互Hook
 */
export function useGraphInteraction() {
  const [selectedNodes, setSelectedNodes] = useState<Set<NodeId>>(new Set());
  const [selectedRelations, setSelectedRelations] = useState<Set<RelationId>>(new Set());
  const [hoveredNode, setHoveredNode] = useState<NodeId | null>(null);
  const [hoveredRelation, setHoveredRelation] = useState<RelationId | null>(null);
  
  // 选择节点
  const selectNode = useCallback((nodeId: NodeId, multiple = false) => {
    setSelectedNodes(prev => {
      const newSet = multiple ? new Set(prev) : new Set();
      if (prev.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  }, []);
  
  // 选择关系
  const selectRelation = useCallback((relationId: RelationId, multiple = false) => {
    setSelectedRelations(prev => {
      const newSet = multiple ? new Set(prev) : new Set();
      if (prev.has(relationId)) {
        newSet.delete(relationId);
      } else {
        newSet.add(relationId);
      }
      return newSet;
    });
  }, []);
  
  // 清空选择
  const clearSelection = useCallback(() => {
    setSelectedNodes(new Set());
    setSelectedRelations(new Set());
  }, []);
  
  // 全选节点
  const selectAllNodes = useCallback((nodeIds: NodeId[]) => {
    setSelectedNodes(new Set(nodeIds));
  }, []);
  
  return {
    selectedNodes,
    selectedRelations,
    hoveredNode,
    hoveredRelation,
    selectNode,
    selectRelation,
    clearSelection,
    selectAllNodes,
    setHoveredNode,
    setHoveredRelation
  };
}

/**
 * 图谱历史记录Hook
 */
export function useGraphHistory(initialData: GraphData) {
  const [history, setHistory] = useState<GraphData[]>([initialData]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;
  
  // 添加历史记录
  const pushHistory = useCallback((data: GraphData) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, currentIndex + 1);
      newHistory.push(data);
      // 限制历史记录数量
      if (newHistory.length > 50) {
        newHistory.shift();
        return newHistory;
      }
      return newHistory;
    });
    setCurrentIndex(prev => Math.min(prev + 1, 49));
  }, [currentIndex]);
  
  // 撤销
  const undo = useCallback(() => {
    if (canUndo) {
      setCurrentIndex(prev => prev - 1);
    }
  }, [canUndo]);
  
  // 重做
  const redo = useCallback(() => {
    if (canRedo) {
      setCurrentIndex(prev => prev + 1);
    }
  }, [canRedo]);
  
  // 获取当前数据
  const currentData = useMemo(() => {
    return history[currentIndex] || initialData;
  }, [history, currentIndex, initialData]);
  
  // 清空历史
  const clearHistory = useCallback(() => {
    setHistory([initialData]);
    setCurrentIndex(0);
  }, [initialData]);
  
  return {
    currentData,
    canUndo,
    canRedo,
    undo,
    redo,
    pushHistory,
    clearHistory
  };
}