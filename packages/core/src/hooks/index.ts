import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  GraphData,
  GraphNode,
  GraphRelation,
  DataSource,
  NodeId,
  RelationId,
  DataSourceId,
  LayoutConfig,
  ViewConfig,
  GraphFilter,
  SearchConfig,
  LayoutResult
} from '../types';
import { GraphModel } from '../models';
import { GraphLayoutEngine } from '../layout';
import { GraphValidator, GraphSearcher, debounce } from '../utils';

/**
 * 图谱数据管理Hook
 */
export function useGraphData(initialData?: GraphData) {
  const [data, setData] = useState<GraphData>(
    initialData || {
      nodes: [],
      relations: [],
      dataSources: []
    }
  );
  
  const [model] = useState(() => new GraphModel(data));
  
  // 同步数据到模型
  useEffect(() => {
    model.setData(data);
  }, [data, model]);
  
  const addNode = useCallback((node: Omit<GraphNode, 'id'>) => {
    const newNode = model.addNode(node);
    setData(model.getData());
    return newNode;
  }, [model]);
  
  const updateNode = useCallback((id: NodeId, updates: Partial<GraphNode>) => {
    const success = model.updateNode(id, updates);
    if (success) {
      setData(model.getData());
    }
    return success;
  }, [model]);
  
  const removeNode = useCallback((id: NodeId) => {
    const success = model.removeNode(id);
    if (success) {
      setData(model.getData());
    }
    return success;
  }, [model]);
  
  const addRelation = useCallback((relation: Omit<GraphRelation, 'id'>) => {
    const newRelation = model.addRelation(relation);
    setData(model.getData());
    return newRelation;
  }, [model]);
  
  const updateRelation = useCallback((id: RelationId, updates: Partial<GraphRelation>) => {
    const success = model.updateRelation(id, updates);
    if (success) {
      setData(model.getData());
    }
    return success;
  }, [model]);
  
  const removeRelation = useCallback((id: RelationId) => {
    const success = model.removeRelation(id);
    if (success) {
      setData(model.getData());
    }
    return success;
  }, [model]);
  
  const addDataSource = useCallback((dataSource: Omit<DataSource, 'id'>) => {
    const newDataSource = model.addDataSource(dataSource);
    setData(model.getData());
    return newDataSource;
  }, [model]);
  
  const updateDataSource = useCallback((id: DataSourceId, updates: Partial<DataSource>) => {
    const success = model.updateDataSource(id, updates);
    if (success) {
      setData(model.getData());
    }
    return success;
  }, [model]);
  
  const removeDataSource = useCallback((id: DataSourceId) => {
    const success = model.removeDataSource(id);
    if (success) {
      setData(model.getData());
    }
    return success;
  }, [model]);
  
  const clearData = useCallback(() => {
    model.clear();
    setData(model.getData());
  }, [model]);
  
  const loadData = useCallback((newData: GraphData) => {
    const validation = GraphValidator.validateGraphData(newData);
    if (!validation.valid) {
      throw new Error(`数据验证失败: ${validation.errors.join(', ')}`);
    }
    setData(newData);
  }, []);
  
  return {
    data,
    model,
    addNode,
    updateNode,
    removeNode,
    addRelation,
    updateRelation,
    removeRelation,
    addDataSource,
    updateDataSource,
    removeDataSource,
    clearData,
    loadData
  };
}

/**
 * 图谱布局管理Hook
 */
export function useGraphLayout(data: GraphData, config?: Partial<LayoutConfig>) {
  const [layoutEngine] = useState(() => new GraphLayoutEngine());
  const [layoutResult, setLayoutResult] = useState<LayoutResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  
  const calculateLayout = useCallback(async () => {
    if (data.nodes.length === 0) {
      setLayoutResult(null);
      return;
    }
    
    setIsCalculating(true);
    try {
      // 使用 setTimeout 来模拟异步计算，避免阻塞UI
      const result = await new Promise<LayoutResult>((resolve) => {
        setTimeout(() => {
          const layout = layoutEngine.calculateLayout(data, config);
          resolve(layout);
        }, 0);
      });
      setLayoutResult(result);
    } finally {
      setIsCalculating(false);
    }
  }, [data, config, layoutEngine]);
  
  const updateConfig = useCallback((newConfig: Partial<LayoutConfig>) => {
    layoutEngine.updateConfig(newConfig);
    calculateLayout();
  }, [layoutEngine, calculateLayout]);
  
  // 数据变化时自动重新计算布局
  useEffect(() => {
    calculateLayout();
  }, [calculateLayout]);
  
  return {
    layoutResult,
    isCalculating,
    calculateLayout,
    updateConfig,
    layoutEngine
  };
}

/**
 * 图谱视图状态管理Hook
 */
export function useGraphView(initialConfig?: Partial<ViewConfig>) {
  const [viewConfig, setViewConfig] = useState<ViewConfig>({
    centerNodeId: null,
    expandedDataSources: new Set(),
    collapsedDataSources: new Set(),
    visibleLayers: 3,
    showRelationLabels: true,
    showNodeDescriptions: true,
    enableGrouping: true,
    enableAnimation: true,
    ...initialConfig
  });
  
  const [selectedNodes, setSelectedNodes] = useState<Set<NodeId>>(new Set());
  const [hoveredNode, setHoveredNode] = useState<NodeId | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  
  const updateViewConfig = useCallback((updates: Partial<ViewConfig>) => {
    setViewConfig(prev => ({ ...prev, ...updates }));
  }, []);
  
  const setCenterNode = useCallback((nodeId: NodeId | null) => {
    setViewConfig(prev => ({ ...prev, centerNodeId: nodeId }));
  }, []);
  
  const toggleDataSourceExpansion = useCallback((dataSourceId: DataSourceId) => {
    setViewConfig(prev => {
      const newExpanded = new Set(prev.expandedDataSources);
      const newCollapsed = new Set(prev.collapsedDataSources);
      
      if (newExpanded.has(dataSourceId)) {
        newExpanded.delete(dataSourceId);
        newCollapsed.add(dataSourceId);
      } else {
        newCollapsed.delete(dataSourceId);
        newExpanded.add(dataSourceId);
      }
      
      return {
        ...prev,
        expandedDataSources: newExpanded,
        collapsedDataSources: newCollapsed
      };
    });
  }, []);
  
  const selectNode = useCallback((nodeId: NodeId, multiSelect: boolean = false) => {
    setSelectedNodes(prev => {
      const newSelection = new Set(multiSelect ? prev : []);
      if (newSelection.has(nodeId)) {
        newSelection.delete(nodeId);
      } else {
        newSelection.add(nodeId);
      }
      return newSelection;
    });
  }, []);
  
  const clearSelection = useCallback(() => {
    setSelectedNodes(new Set());
  }, []);
  
  const zoom = useCallback((delta: number, center?: { x: number; y: number }) => {
    setZoomLevel(prev => {
      const newZoom = Math.max(0.1, Math.min(5, prev + delta));
      
      // 如果提供了中心点，调整平移偏移以保持中心点位置
      if (center) {
        const zoomRatio = newZoom / prev;
        setPanOffset(prevPan => ({
          x: center.x - (center.x - prevPan.x) * zoomRatio,
          y: center.y - (center.y - prevPan.y) * zoomRatio
        }));
      }
      
      return newZoom;
    });
  }, []);
  
  const pan = useCallback((deltaX: number, deltaY: number) => {
    setPanOffset(prev => ({
      x: prev.x + deltaX,
      y: prev.y + deltaY
    }));
  }, []);
  
  const resetView = useCallback(() => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
    clearSelection();
    setHoveredNode(null);
  }, [clearSelection]);
  
  return {
    viewConfig,
    selectedNodes,
    hoveredNode,
    zoomLevel,
    panOffset,
    updateViewConfig,
    setCenterNode,
    toggleDataSourceExpansion,
    selectNode,
    clearSelection,
    setHoveredNode,
    zoom,
    pan,
    resetView
  };
}

/**
 * 图谱搜索Hook
 */
export function useGraphSearch(data: GraphData) {
  const [searchConfig, setSearchConfig] = useState<SearchConfig>({
    keyword: '',
    fields: ['label'],
    caseSensitive: false
  });
  
  const [searchResults, setSearchResults] = useState<{
    nodes: GraphNode[];
    relations: GraphRelation[];
  }>({ nodes: [], relations: [] });
  
  const [isSearching, setIsSearching] = useState(false);
  
  // 防抖搜索函数
  const debouncedSearch = useMemo(
    () => debounce((config: SearchConfig) => {
      setIsSearching(true);
      try {
        const nodes = GraphSearcher.searchNodes(data, config);
        const relations = GraphSearcher.searchRelations(data, config.keyword, config.caseSensitive);
        setSearchResults({ nodes, relations });
      } finally {
        setIsSearching(false);
      }
    }, 300),
    [data]
  );
  
  const search = useCallback((config: Partial<SearchConfig>) => {
    const newConfig = { ...searchConfig, ...config };
    setSearchConfig(newConfig);
    
    if (newConfig.keyword.trim()) {
      debouncedSearch(newConfig);
    } else {
      setSearchResults({ nodes: [], relations: [] });
      setIsSearching(false);
    }
  }, [searchConfig, debouncedSearch]);
  
  const clearSearch = useCallback(() => {
    setSearchConfig(prev => ({ ...prev, keyword: '' }));
    setSearchResults({ nodes: [], relations: [] });
    setIsSearching(false);
  }, []);
  
  return {
    searchConfig,
    searchResults,
    isSearching,
    search,
    clearSearch
  };
}

/**
 * 图谱过滤Hook
 */
export function useGraphFilter(data: GraphData) {
  const [filter, setFilter] = useState<GraphFilter>({
    nodeTypes: [],
    relationTypes: [],
    dataSources: [],
    showIsolatedNodes: true
  });
  
  const filteredData = useMemo(() => {
    let filteredNodes = data.nodes;
    let filteredRelations = data.relations;
    
    // 按节点类型过滤
    if (filter.nodeTypes.length > 0) {
      filteredNodes = filteredNodes.filter(node => 
        filter.nodeTypes.includes(node.type)
      );
    }
    
    // 按数据源过滤
    if (filter.dataSources.length > 0) {
      filteredNodes = filteredNodes.filter(node => 
        filter.dataSources.includes(node.dataSourceId)
      );
    }
    
    // 获取过滤后节点的ID集合
    const nodeIds = new Set(filteredNodes.map(node => node.id));
    
    // 过滤关系：只保留两端节点都存在的关系
    filteredRelations = filteredRelations.filter(relation => 
      nodeIds.has(relation.sourceId) && nodeIds.has(relation.targetId)
    );
    
    // 按关系类型过滤
    if (filter.relationTypes.length > 0) {
      filteredRelations = filteredRelations.filter(relation => 
        filter.relationTypes.includes(relation.type)
      );
    }
    
    // 处理孤立节点
    if (!filter.showIsolatedNodes) {
      const connectedNodeIds = new Set<NodeId>();
      filteredRelations.forEach(relation => {
        connectedNodeIds.add(relation.sourceId);
        connectedNodeIds.add(relation.targetId);
      });
      
      filteredNodes = filteredNodes.filter(node => 
        connectedNodeIds.has(node.id)
      );
    }
    
    return {
      nodes: filteredNodes,
      relations: filteredRelations,
      dataSources: data.dataSources
    };
  }, [data, filter]);
  
  const updateFilter = useCallback((updates: Partial<GraphFilter>) => {
    setFilter(prev => ({ ...prev, ...updates }));
  }, []);
  
  const clearFilter = useCallback(() => {
    setFilter({
      nodeTypes: [],
      relationTypes: [],
      dataSources: [],
      showIsolatedNodes: true
    });
  }, []);
  
  const toggleNodeType = useCallback((nodeType: string) => {
    setFilter(prev => ({
      ...prev,
      nodeTypes: prev.nodeTypes.includes(nodeType)
        ? prev.nodeTypes.filter(type => type !== nodeType)
        : [...prev.nodeTypes, nodeType]
    }));
  }, []);
  
  const toggleRelationType = useCallback((relationType: string) => {
    setFilter(prev => ({
      ...prev,
      relationTypes: prev.relationTypes.includes(relationType)
        ? prev.relationTypes.filter(type => type !== relationType)
        : [...prev.relationTypes, relationType]
    }));
  }, []);
  
  const toggleDataSource = useCallback((dataSourceId: DataSourceId) => {
    setFilter(prev => ({
      ...prev,
      dataSources: prev.dataSources.includes(dataSourceId)
        ? prev.dataSources.filter(id => id !== dataSourceId)
        : [...prev.dataSources, dataSourceId]
    }));
  }, []);
  
  return {
    filter,
    filteredData,
    updateFilter,
    clearFilter,
    toggleNodeType,
    toggleRelationType,
    toggleDataSource
  };
}

/**
 * 图谱交互Hook
 */
export function useGraphInteraction() {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartPos, setDragStartPos] = useState<{ x: number; y: number } | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionBox, setSelectionBox] = useState<{
    startX: number;
    startY: number;
    endX: number;
    endY: number;
  } | null>(null);
  
  const dragRef = useRef<{ nodeId: NodeId | null; offset: { x: number; y: number } }>({ 
    nodeId: null, 
    offset: { x: 0, y: 0 } 
  });
  
  const startDrag = useCallback((nodeId: NodeId, startPos: { x: number; y: number }, offset: { x: number; y: number }) => {
    setIsDragging(true);
    setDragStartPos(startPos);
    dragRef.current = { nodeId, offset };
  }, []);
  
  const updateDrag = useCallback((currentPos: { x: number; y: number }) => {
    if (!isDragging || !dragStartPos) return null;
    
    return {
      nodeId: dragRef.current.nodeId,
      position: {
        x: currentPos.x - dragRef.current.offset.x,
        y: currentPos.y - dragRef.current.offset.y
      }
    };
  }, [isDragging, dragStartPos]);
  
  const endDrag = useCallback(() => {
    setIsDragging(false);
    setDragStartPos(null);
    dragRef.current = { nodeId: null, offset: { x: 0, y: 0 } };
  }, []);
  
  const startSelection = useCallback((startPos: { x: number; y: number }) => {
    setIsSelecting(true);
    setSelectionBox({
      startX: startPos.x,
      startY: startPos.y,
      endX: startPos.x,
      endY: startPos.y
    });
  }, []);
  
  const updateSelection = useCallback((currentPos: { x: number; y: number }) => {
    if (!isSelecting || !selectionBox) return;
    
    setSelectionBox(prev => prev ? {
      ...prev,
      endX: currentPos.x,
      endY: currentPos.y
    } : null);
  }, [isSelecting, selectionBox]);
  
  const endSelection = useCallback(() => {
    const box = selectionBox;
    setIsSelecting(false);
    setSelectionBox(null);
    return box;
  }, [selectionBox]);
  
  const getNodesInSelectionBox = useCallback((nodes: Array<{ id: NodeId; x: number; y: number }>) => {
    if (!selectionBox) return [];
    
    const { startX, startY, endX, endY } = selectionBox;
    const minX = Math.min(startX, endX);
    const maxX = Math.max(startX, endX);
    const minY = Math.min(startY, endY);
    const maxY = Math.max(startY, endY);
    
    return nodes.filter(node => 
      node.x >= minX && node.x <= maxX && node.y >= minY && node.y <= maxY
    ).map(node => node.id);
  }, [selectionBox]);
  
  return {
    isDragging,
    isSelecting,
    selectionBox,
    startDrag,
    updateDrag,
    endDrag,
    startSelection,
    updateSelection,
    endSelection,
    getNodesInSelectionBox
  };
}

/**
 * 图谱历史记录Hook
 */
export function useGraphHistory(initialData: GraphData) {
  const [history, setHistory] = useState<GraphData[]>([initialData]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const maxHistorySize = 50;
  
  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;
  
  const pushState = useCallback((data: GraphData) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, currentIndex + 1);
      newHistory.push(data);
      
      // 限制历史记录大小
      if (newHistory.length > maxHistorySize) {
        newHistory.shift();
        setCurrentIndex(prev => prev - 1);
      } else {
        setCurrentIndex(newHistory.length - 1);
      }
      
      return newHistory;
    });
  }, [currentIndex]);
  
  const undo = useCallback(() => {
    if (canUndo) {
      setCurrentIndex(prev => prev - 1);
      return history[currentIndex - 1];
    }
    return null;
  }, [canUndo, history, currentIndex]);
  
  const redo = useCallback(() => {
    if (canRedo) {
      setCurrentIndex(prev => prev + 1);
      return history[currentIndex + 1];
    }
    return null;
  }, [canRedo, history, currentIndex]);
  
  const getCurrentState = useCallback(() => {
    return history[currentIndex];
  }, [history, currentIndex]);
  
  const clearHistory = useCallback((newInitialData: GraphData) => {
    setHistory([newInitialData]);
    setCurrentIndex(0);
  }, []);
  
  return {
    canUndo,
    canRedo,
    pushState,
    undo,
    redo,
    getCurrentState,
    clearHistory
  };
}