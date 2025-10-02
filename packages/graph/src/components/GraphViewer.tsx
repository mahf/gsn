import React, { useRef, useEffect, useMemo, useCallback } from 'react';
import {
  useGraphData,
  useGraphLayout,
  useGraphView,
  useGraphInteraction,
  GraphModel,
  GraphLayoutEngine,
  createGraphModel,
  createLayoutEngine,
  GraphData,
  LayoutResult,
  GraphNode,
  GraphRelation,
  DataSource
} from '../types/core';
import { GraphViewerProps } from '../types';
import { GraphCanvas } from './GraphCanvas';
import { GraphTooltip } from './GraphTooltip';
import { GraphContextMenu } from './GraphContextMenu';
import { useGraphTheme } from '../hooks/useGraphTheme';
import { useGraphAnimation } from '../hooks/useGraphAnimation';
import { useGraphPerformance } from '../hooks/useGraphPerformance';

/**
 * 图谱查看器组件
 * 提供完整的知识图谱可视化功能
 */
export const GraphViewer: React.FC<GraphViewerProps> = ({
  data,
  layoutResult: externalLayoutResult,
  viewConfig = {},
  selectedNodes = new Set(),
  hoveredNode = null,
  zoomLevel = 1,
  panOffset = { x: 0, y: 0 },
  
  // 自定义渲染器
  nodeRenderer,
  relationRenderer,
  groupRenderer,
  
  // 控制选项
  enableZoom = true,
  enablePan = true,
  enableSelection = true,
  enableDrag = true,
  enableAnimation = true,
  
  // 样式配置
  theme = 'light',
  colorScheme,
  
  // 性能选项
  virtualizeNodes = false,
  maxVisibleNodes = 1000,
  
  // 调试选项
  showDebugInfo = false,
  showBounds = false,
  
  // 事件处理器
  onNodeClick,
  onNodeDoubleClick,
  onNodeMouseEnter,
  onNodeMouseLeave,
  onNodeMouseDown,
  onNodeDragStart,
  onNodeDrag,
  onNodeDragEnd,
  onNodeContextMenu,
  
  onRelationClick,
  onRelationDoubleClick,
  onRelationMouseEnter,
  onRelationMouseLeave,
  onRelationContextMenu,
  
  onGroupClick,
  onGroupToggle,
  onGroupContextMenu,
  
  onCanvasClick,
  onCanvasDoubleClick,
  onCanvasMouseDown,
  onCanvasMouseMove,
  onCanvasMouseUp,
  onCanvasContextMenu,
  onCanvasWheel,
  
  className,
  style
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  
  // 创建图谱模型和布局引擎
  const graphModel = useMemo(() => createGraphModel(data), [data]);
  const layoutEngine = useMemo(() => createLayoutEngine(), []);
  
  // 使用核心hooks
  const { graphData, updateGraphData } = useGraphData(graphModel);
  const { layoutResult, updateLayout, isLayouting } = useGraphLayout(
    layoutEngine,
    graphData,
    externalLayoutResult
  );
  const {
    viewState,
    setZoom,
    setPan,
    setCenterNode,
    toggleDataSourceExpansion,
    setSelectedNodes,
    setHoveredNode
  } = useGraphView({
    ...viewConfig,
    zoomLevel,
    panOffset,
    selectedNodes,
    hoveredNode
  });
  
  const {
    isDragging,
    dragState,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp
  } = useGraphInteraction({
    enableDrag,
    onNodeDragStart,
    onNodeDrag,
    onNodeDragEnd
  });
  
  // 主题和样式
  const { themeConfig, getNodeColor, getRelationColor } = useGraphTheme(theme, colorScheme);
  
  // 动画控制
  const { animationConfig, animateLayout } = useGraphAnimation(enableAnimation);
  
  // 性能优化
  const { visibleNodes, visibleRelations } = useGraphPerformance({
    layoutResult,
    viewState,
    virtualizeNodes,
    maxVisibleNodes
  });
  
  // 工具提示状态
  const [tooltip, setTooltip] = React.useState<{
    target: any;
    position: { x: number; y: number };
    visible: boolean;
  }>({ target: null, position: { x: 0, y: 0 }, visible: false });
  
  // 上下文菜单状态
  const [contextMenu, setContextMenu] = React.useState<{
    target: any;
    position: { x: number; y: number };
    visible: boolean;
  }>({ target: null, position: { x: 0, y: 0 }, visible: false });
  
  // 处理容器尺寸变化
  useEffect(() => {
    if (!containerRef.current) return;
    
    const resizeObserver = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      updateLayout({ width, height });
    });
    
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, [updateLayout]);
  
  // 处理数据变化
  useEffect(() => {
    updateGraphData(data);
  }, [data, updateGraphData]);
  
  // 节点事件处理
  const handleNodeClick = useCallback((node: any, event: React.MouseEvent) => {
    if (enableSelection) {
      const newSelection = new Set(selectedNodes);
      if (event.ctrlKey || event.metaKey) {
        if (newSelection.has(node.id)) {
          newSelection.delete(node.id);
        } else {
          newSelection.add(node.id);
        }
      } else {
        newSelection.clear();
        newSelection.add(node.id);
      }
      setSelectedNodes(newSelection);
    }
    onNodeClick?.(node, event);
  }, [enableSelection, selectedNodes, setSelectedNodes, onNodeClick]);
  
  const handleNodeMouseEnter = useCallback((node: any, event: React.MouseEvent) => {
    setHoveredNode(node.id);
    
    // 显示工具提示
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      setTooltip({
        target: node,
        position: {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top
        },
        visible: true
      });
    }
    
    onNodeMouseEnter?.(node, event);
  }, [setHoveredNode, onNodeMouseEnter]);
  
  const handleNodeMouseLeave = useCallback((node: any, event: React.MouseEvent) => {
    setHoveredNode(null);
    setTooltip(prev => ({ ...prev, visible: false }));
    onNodeMouseLeave?.(node, event);
  }, [setHoveredNode, onNodeMouseLeave]);
  
  const handleNodeContextMenu = useCallback((node: any, event: React.MouseEvent) => {
    event.preventDefault();
    
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      setContextMenu({
        target: node,
        position: {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top
        },
        visible: true
      });
    }
    
    onNodeContextMenu?.(node, event);
  }, [onNodeContextMenu]);
  
  // 关系事件处理
  const handleRelationClick = useCallback((relation: any, event: React.MouseEvent) => {
    onRelationClick?.(relation, event);
  }, [onRelationClick]);
  
  const handleRelationMouseEnter = useCallback((relation: any, event: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      setTooltip({
        target: relation,
        position: {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top
        },
        visible: true
      });
    }
    
    onRelationMouseEnter?.(relation, event);
  }, [onRelationMouseEnter]);
  
  const handleRelationMouseLeave = useCallback((relation: any, event: React.MouseEvent) => {
    setTooltip(prev => ({ ...prev, visible: false }));
    onRelationMouseLeave?.(relation, event);
  }, [onRelationMouseLeave]);
  
  // 分组事件处理
  const handleGroupClick = useCallback((dataSource: any, event: React.MouseEvent) => {
    onGroupClick?.(dataSource, event);
  }, [onGroupClick]);
  
  const handleGroupToggle = useCallback((dataSourceId: string) => {
    toggleDataSourceExpansion(dataSourceId);
    onGroupToggle?.(dataSourceId);
  }, [toggleDataSourceExpansion, onGroupToggle]);
  
  // 画布事件处理
  const handleCanvasClick = useCallback((event: React.MouseEvent) => {
    if (enableSelection) {
      setSelectedNodes(new Set());
    }
    setContextMenu(prev => ({ ...prev, visible: false }));
    onCanvasClick?.(event);
  }, [enableSelection, setSelectedNodes, onCanvasClick]);
  
  const handleCanvasWheel = useCallback((event: React.WheelEvent) => {
    if (enableZoom) {
      event.preventDefault();
      const delta = event.deltaY > 0 ? 0.9 : 1.1;
      const newZoom = Math.max(0.1, Math.min(5, viewState.zoomLevel * delta));
      setZoom(newZoom);
    }
    onCanvasWheel?.(event);
  }, [enableZoom, viewState.zoomLevel, setZoom, onCanvasWheel]);
  
  // 关闭上下文菜单
  const handleCloseContextMenu = useCallback(() => {
    setContextMenu(prev => ({ ...prev, visible: false }));
  }, []);
  
  // 渲染加载状态
  if (isLayouting) {
    return (
      <div 
        className={`graph-viewer graph-viewer--loading ${className || ''}`}
        style={style}
      >
        <div className="graph-viewer__loading">
          <div className="graph-viewer__spinner" />
          <span>正在计算布局...</span>
        </div>
      </div>
    );
  }
  
  // 渲染主要内容
  return (
    <div 
      ref={containerRef}
      className={`graph-viewer graph-viewer--${theme} ${className || ''}`}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        ...style
      }}
      onWheel={handleCanvasWheel}
    >
      <GraphCanvas
        ref={svgRef}
        data={graphData}
        layoutResult={layoutResult}
        viewState={viewState}
        visibleNodes={visibleNodes}
        visibleRelations={visibleRelations}
        themeConfig={themeConfig}
        animationConfig={animationConfig}
        
        // 自定义渲染器
        nodeRenderer={nodeRenderer}
        relationRenderer={relationRenderer}
        groupRenderer={groupRenderer}
        
        // 事件处理器
        onNodeClick={handleNodeClick}
        onNodeDoubleClick={onNodeDoubleClick}
        onNodeMouseEnter={handleNodeMouseEnter}
        onNodeMouseLeave={handleNodeMouseLeave}
        onNodeMouseDown={onNodeMouseDown}
        onNodeContextMenu={handleNodeContextMenu}
        
        onRelationClick={handleRelationClick}
        onRelationDoubleClick={onRelationDoubleClick}
        onRelationMouseEnter={handleRelationMouseEnter}
        onRelationMouseLeave={handleRelationMouseLeave}
        onRelationContextMenu={onRelationContextMenu}
        
        onGroupClick={handleGroupClick}
        onGroupToggle={handleGroupToggle}
        onGroupContextMenu={onGroupContextMenu}
        
        onCanvasClick={handleCanvasClick}
        onCanvasDoubleClick={onCanvasDoubleClick}
        onCanvasMouseDown={onCanvasMouseDown}
        onCanvasMouseMove={onCanvasMouseMove}
        onCanvasMouseUp={onCanvasMouseUp}
        onCanvasContextMenu={onCanvasContextMenu}
        
        // 控制选项
        enablePan={enablePan}
        enableSelection={enableSelection}
        enableDrag={enableDrag}
        
        // 调试选项
        showDebugInfo={showDebugInfo}
        showBounds={showBounds}
      />
      
      {/* 工具提示 */}
      <GraphTooltip
        target={tooltip.target}
        position={tooltip.position}
        visible={tooltip.visible}
      />
      
      {/* 上下文菜单 */}
      <GraphContextMenu
        target={contextMenu.target}
        position={contextMenu.position}
        visible={contextMenu.visible}
        onClose={handleCloseContextMenu}
      />
    </div>
  );
};

GraphViewer.displayName = 'GraphViewer';