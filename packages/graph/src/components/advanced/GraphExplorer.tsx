import React, { useState, useCallback, useMemo } from 'react';
import { GraphExplorerProps } from '../../types';
import { GraphModel } from '../../models/GraphModel';
import { GraphLayoutEngine } from '../../layout/GraphLayoutEngine';
import {
  GraphNode,
  GraphRelation
} from '../../types/core';
import { GraphViewer } from '../GraphViewer';
import { GraphMinimap } from '../controls/GraphMinimap';
import { GraphSearch } from '../controls/GraphSearch';
import { GraphFilter } from '../controls/GraphFilter';
import { GraphLegend } from '../controls/GraphLegend';
import { GraphTooltip } from '../utils/GraphTooltip';

/**
 * 浏览模式
 */
type ExploreMode = 'overview' | 'focus' | 'path' | 'neighborhood';

/**
 * 焦点状态
 */
type FocusState = {
  centerNode?: string;
  depth: number;
  direction: 'upstream' | 'downstream' | 'both';
};

/**
 * 路径状态
 */
type PathState = {
  startNode?: string;
  endNode?: string;
  paths: string[][];
  selectedPath?: number;
};

/**
 * 图谱浏览器组件
 */
export const GraphExplorer: React.FC<GraphExplorerProps> = ({
  model,
  layoutEngine,
  exploreMode: initialExploreMode = 'overview',
  showMinimap = true,
  showSearch = true,
  showFilter = true,
  showLegend = true,
  showBreadcrumb = true,
  showStatistics = true,
  minimapPosition = 'bottom-right',
  searchPosition = 'top-right',
  filterPosition = 'left',
  legendPosition = 'bottom-left',
  maxDepth = 3,
  maxPathLength = 10,
  autoLayout = true,
  theme = 'light',
  className,
  style,
  onModeChange,
  onFocusChange,
  onPathChange,
  onNodeSelect,
  onStatisticsUpdate
}) => {
  const [exploreMode, setExploreMode] = useState<ExploreMode>(initialExploreMode);
  const [focusState, setFocusState] = useState<FocusState>({
    depth: 2,
    direction: 'both'
  });
  const [pathState, setPathState] = useState<PathState>({
    paths: []
  });
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<any>({});
  const [tooltip, setTooltip] = useState<{ x: number; y: number; content: React.ReactNode } | null>(null);
  
  const baseClass = 'graph-explorer';
  const classes = [
    baseClass,
    `${baseClass}--${exploreMode}`,
    `${baseClass}--${theme}`,
    className
  ].filter(Boolean).join(' ');

  // 计算当前显示的节点和关系
  const visibleData = useMemo(() => {
    let visibleNodes = model.getNodes();
    let visibleRelations = model.getRelations();

    switch (exploreMode) {
      case 'focus':
        if (focusState.centerNode) {
          const centerNode = model.getNode(focusState.centerNode);
          if (centerNode) {
            const connectedNodes = new Set<string>([focusState.centerNode]);
            const connectedRelations = new Set<string>();

            // 根据深度和方向获取相关节点
            const getConnectedNodes = (nodeId: string, currentDepth: number) => {
              if (currentDepth >= focusState.depth) return;

              const nodeRelations = model.getNodeRelations(nodeId);
              nodeRelations.forEach(relation => {
                const shouldInclude = 
                  focusState.direction === 'both' ||
                  (focusState.direction === 'upstream' && relation.targetId === nodeId) ||
                  (focusState.direction === 'downstream' && relation.sourceId === nodeId);

                if (shouldInclude) {
                  connectedRelations.add(relation.id);
                  const otherNodeId = relation.sourceId === nodeId ? relation.targetId : relation.sourceId;
                  if (!connectedNodes.has(otherNodeId)) {
                    connectedNodes.add(otherNodeId);
                    getConnectedNodes(otherNodeId, currentDepth + 1);
                  }
                }
              });
            };

            getConnectedNodes(focusState.centerNode, 0);

            visibleNodes = visibleNodes.filter(node => connectedNodes.has(node.id));
            visibleRelations = visibleRelations.filter(relation => connectedRelations.has(relation.id));
          }
        }
        break;

      case 'path':
        if (pathState.startNode && pathState.endNode && pathState.selectedPath !== undefined) {
          const selectedPath = pathState.paths[pathState.selectedPath];
          if (selectedPath) {
            const pathNodes = new Set(selectedPath);
            const pathRelations = new Set<string>();

            // 获取路径上的关系
            for (let i = 0; i < selectedPath.length - 1; i++) {
              const sourceId = selectedPath[i];
              const targetId = selectedPath[i + 1];
              const relation = model.getRelations().find(r => 
                (r.sourceId === sourceId && r.targetId === targetId) ||
                (r.sourceId === targetId && r.targetId === sourceId)
              );
              if (relation) {
                pathRelations.add(relation.id);
              }
            }

            visibleNodes = visibleNodes.filter(node => pathNodes.has(node.id));
            visibleRelations = visibleRelations.filter(relation => pathRelations.has(relation.id));
          }
        }
        break;

      case 'neighborhood':
        if (selectedNode) {
          const neighborNodes = new Set<string>([selectedNode]);
          const neighborRelations = new Set<string>();

          // 获取直接邻居
          const nodeRelations = model.getNodeRelations(selectedNode);
          nodeRelations.forEach(relation => {
            neighborRelations.add(relation.id);
            const otherNodeId = relation.sourceId === selectedNode ? relation.targetId : relation.sourceId;
            neighborNodes.add(otherNodeId);
          });

          visibleNodes = visibleNodes.filter(node => neighborNodes.has(node.id));
          visibleRelations = visibleRelations.filter(relation => neighborRelations.has(relation.id));
        }
        break;

      default: // overview
        // 显示所有节点和关系
        break;
    }

    return { nodes: visibleNodes, relations: visibleRelations };
  }, [model, exploreMode, focusState, pathState, selectedNode]);

  // 计算统计信息
  const statistics = useMemo(() => {
    const stats = {
      totalNodes: model.getNodes().length,
      totalRelations: model.getRelations().length,
      visibleNodes: visibleData.nodes.length,
      visibleRelations: visibleData.relations.length,
      dataSources: new Set(model.getNodes().map(n => n.dataSourceId)).size,
      nodeTypes: new Set(model.getNodes().map(n => n.type)).size,
      relationTypes: new Set(model.getRelations().map(r => r.type)).size
    };

    onStatisticsUpdate?.(stats);
    return stats;
  }, [model, visibleData, onStatisticsUpdate]);

  // 处理浏览模式变化
  const handleModeChange = useCallback((newMode: ExploreMode) => {
    setExploreMode(newMode);
    onModeChange?.(newMode);
  }, [onModeChange]);

  // 处理焦点变化
  const handleFocusChange = useCallback((newFocus: FocusState) => {
    setFocusState(newFocus);
    onFocusChange?.(newFocus);
  }, [onFocusChange]);

  // 处理路径变化
  const handlePathChange = useCallback((newPath: PathState) => {
    setPathState(newPath);
    onPathChange?.(newPath);
  }, [onPathChange]);

  // 处理节点点击
  const handleNodeClick = useCallback((node: GraphNode, event: React.MouseEvent) => {
    setSelectedNode(node.id);
    onNodeSelect?.(node);

    switch (exploreMode) {
      case 'focus':
        handleFocusChange({
          ...focusState,
          centerNode: node.id
        });
        break;

      case 'path':
        if (!pathState.startNode) {
          handlePathChange({
            ...pathState,
            startNode: node.id
          });
        } else if (!pathState.endNode && node.id !== pathState.startNode) {
          // 计算路径
          const paths = model.findPaths(pathState.startNode, node.id, maxPathLength);
          handlePathChange({
            ...pathState,
            endNode: node.id,
            paths,
            selectedPath: paths.length > 0 ? 0 : undefined
          });
        } else {
          // 重新开始路径选择
          handlePathChange({
            startNode: node.id,
            endNode: undefined,
            paths: [],
            selectedPath: undefined
          });
        }
        break;

      case 'neighborhood':
        // 在邻域模式下，点击节点会切换到该节点的邻域
        break;
    }
  }, [exploreMode, focusState, pathState, maxPathLength, model, handleFocusChange, handlePathChange, onNodeSelect]);

  // 处理节点悬停
  const handleNodeHover = useCallback((node: GraphNode | null, event?: React.MouseEvent) => {
    setHoveredNode(node?.id || null);
    
    if (node && event) {
      setTooltip({
        x: event.clientX,
        y: event.clientY,
        content: (
          <div>
            <div><strong>{node.label}</strong></div>
            <div>类型: {node.type}</div>
            <div>数据源: {node.dataSourceId}</div>
            {node.description && <div>{node.description}</div>}
          </div>
        )
      });
    } else {
      setTooltip(null);
    }
  }, []);

  // 处理关系悬停
  const handleRelationHover = useCallback((relation: GraphRelation | null, event?: React.MouseEvent) => {
    if (relation && event) {
      setTooltip({
        x: event.clientX,
        y: event.clientY,
        content: (
          <div>
            <div><strong>{relation.label}</strong></div>
            <div>类型: {relation.type}</div>
            {relation.description && <div>{relation.description}</div>}
            {relation.properties?.weight && <div>权重: {relation.properties.weight}</div>}
          </div>
        )
      });
    } else {
      setTooltip(null);
    }
  }, []);

  return (
    <div className={classes} style={style}>
      {/* 控制面板 */}
      <div className={`${baseClass}__controls`}>
        {/* 模式切换 */}
        <div className={`${baseClass}__mode-selector`}>
          <label>浏览模式:</label>
          <select 
            value={exploreMode} 
            onChange={(e) => handleModeChange(e.target.value as ExploreMode)}
          >
            <option value="overview">总览</option>
            <option value="focus">焦点</option>
            <option value="path">路径</option>
            <option value="neighborhood">邻域</option>
          </select>
        </div>

        {/* 焦点模式控制 */}
        {exploreMode === 'focus' && (
          <div className={`${baseClass}__focus-controls`}>
            <label>深度:</label>
            <input
              type="range"
              min="1"
              max={maxDepth}
              value={focusState.depth}
              onChange={(e) => handleFocusChange({
                ...focusState,
                depth: parseInt(e.target.value)
              })}
            />
            <span>{focusState.depth}</span>
            
            <label>方向:</label>
            <select
              value={focusState.direction}
              onChange={(e) => handleFocusChange({
                ...focusState,
                direction: e.target.value as any
              })}
            >
              <option value="both">双向</option>
              <option value="upstream">上游</option>
              <option value="downstream">下游</option>
            </select>
          </div>
        )}

        {/* 路径模式控制 */}
        {exploreMode === 'path' && (
          <div className={`${baseClass}__path-controls`}>
            <div>起点: {pathState.startNode || '请选择'}</div>
            <div>终点: {pathState.endNode || '请选择'}</div>
            {pathState.paths.length > 0 && (
              <div>
                <label>路径:</label>
                <select
                  value={pathState.selectedPath || ''}
                  onChange={(e) => handlePathChange({
                    ...pathState,
                    selectedPath: parseInt(e.target.value)
                  })}
                >
                  {pathState.paths.map((path, index) => (
                    <option key={index} value={index}>
                      路径 {index + 1} (长度: {path.length})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <button onClick={() => handlePathChange({ paths: [] })}>重置</button>
          </div>
        )}
      </div>

      {/* 面包屑导航 */}
      {showBreadcrumb && (
        <div className={`${baseClass}__breadcrumb`}>
          <span>当前视图: </span>
          <span className={`${baseClass}__breadcrumb-item`}>
            {exploreMode === 'overview' && '总览'}
            {exploreMode === 'focus' && `焦点: ${focusState.centerNode || '未选择'}`}
            {exploreMode === 'path' && `路径: ${pathState.startNode || '?'} → ${pathState.endNode || '?'}`}
            {exploreMode === 'neighborhood' && `邻域: ${selectedNode || '未选择'}`}
          </span>
        </div>
      )}

      {/* 统计信息 */}
      {showStatistics && (
        <div className={`${baseClass}__statistics`}>
          <div>节点: {statistics.visibleNodes}/{statistics.totalNodes}</div>
          <div>关系: {statistics.visibleRelations}/{statistics.totalRelations}</div>
          <div>数据源: {statistics.dataSources}</div>
        </div>
      )}

      {/* 主视图 */}
      <GraphViewer
        model={model}
        layoutEngine={layoutEngine}
        visibleNodes={visibleData.nodes}
        visibleRelations={visibleData.relations}
        searchQuery={searchQuery}
        filters={filters}
        selectedNodes={selectedNode ? [selectedNode] : []}
        highlightedNodes={hoveredNode ? [hoveredNode] : []}
        onNodeClick={handleNodeClick}
        onNodeMouseEnter={handleNodeHover}
        onNodeMouseLeave={() => handleNodeHover(null)}
        onRelationMouseEnter={handleRelationHover}
        onRelationMouseLeave={() => handleRelationHover(null)}
        theme={theme}
        className={`${baseClass}__viewer`}
      />

      {/* 缩略图 */}
      {showMinimap && (
        <GraphMinimap
          model={model}
          layoutEngine={layoutEngine}
          position={minimapPosition}
          theme={theme}
          className={`${baseClass}__minimap`}
        />
      )}

      {/* 搜索 */}
      {showSearch && (
        <GraphSearch
          nodes={visibleData.nodes}
          relations={visibleData.relations}
          query={searchQuery}
          onQueryChange={setSearchQuery}
          position={searchPosition}
          theme={theme}
          className={`${baseClass}__search`}
        />
      )}

      {/* 过滤器 */}
      {showFilter && (
        <GraphFilter
          nodes={visibleData.nodes}
          relations={visibleData.relations}
          filters={filters}
          onFiltersChange={setFilters}
          position={filterPosition}
          theme={theme}
          className={`${baseClass}__filter`}
        />
      )}

      {/* 图例 */}
      {showLegend && (
        <GraphLegend
          nodes={visibleData.nodes}
          relations={visibleData.relations}
          position={legendPosition}
          theme={theme}
          className={`${baseClass}__legend`}
        />
      )}

      {/* 工具提示 */}
      {tooltip && (
        <GraphTooltip
          x={tooltip.x}
          y={tooltip.y}
          content={tooltip.content}
          theme={theme}
        />
      )}
    </div>
  );
};

export default GraphExplorer;