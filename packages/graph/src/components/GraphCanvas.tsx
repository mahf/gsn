import React, { forwardRef, useMemo, useCallback } from 'react';
import { GraphData, LayoutResult, GraphNode, GraphRelation, DataSource } from '../types/core';
import { GraphNode as GraphNodeComponent } from './GraphNode';
import { GraphRelation as GraphRelationComponent } from './GraphRelation';
import { GraphGroup } from './GraphGroup';
import {
  NodeRenderProps,
  RelationRenderProps,
  GroupRenderProps,
  CanvasEventHandlers,
  GraphTheme,
  AnimationConfig
} from '../types';

interface ViewState {
  zoomLevel: number;
  panOffset: { x: number; y: number };
  selectedNodes: Set<string>;
  hoveredNode: string | null;
  expandedDataSources: Set<string>;
  centerNode: string | null;
}

interface GraphCanvasProps extends CanvasEventHandlers {
  data: GraphData;
  layoutResult: LayoutResult | null;
  viewState: ViewState;
  visibleNodes: GraphNode[];
  visibleRelations: GraphRelation[];
  themeConfig: GraphTheme;
  animationConfig: AnimationConfig;

  // 自定义渲染器
  nodeRenderer?: React.ComponentType<NodeRenderProps>;
  relationRenderer?: React.ComponentType<RelationRenderProps>;
  groupRenderer?: React.ComponentType<GroupRenderProps>;

  // 控制选项
  enablePan?: boolean;
  enableSelection?: boolean;
  enableDrag?: boolean;

  // 调试选项
  showDebugInfo?: boolean;
  showBounds?: boolean;
}

/**
 * 图谱画布组件
 * 负责渲染SVG内容
 */
export const GraphCanvas = forwardRef<SVGSVGElement, GraphCanvasProps>((
  {
    data,
    layoutResult,
    viewState,
    visibleNodes,
    visibleRelations,
    themeConfig,
    animationConfig,

    // 自定义渲染器
    nodeRenderer: CustomNodeRenderer,
    relationRenderer: CustomRelationRenderer,
    groupRenderer: CustomGroupRenderer,

    // 事件处理器
    onNodeClick,
    onNodeDoubleClick,
    onNodeMouseEnter,
    onNodeMouseLeave,
    onNodeMouseDown,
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

    // 控制选项
    enablePan = true,
    enableSelection = true,
    enableDrag = true,

    // 调试选项
    showDebugInfo = false,
    showBounds = false
  },
  ref
) => {
  const { zoomLevel, panOffset, selectedNodes, hoveredNode, expandedDataSources } = viewState;

  // 计算变换矩阵
  const transform = useMemo(() => {
    return `translate(${panOffset.x}, ${panOffset.y}) scale(${zoomLevel})`;
  }, [panOffset.x, panOffset.y, zoomLevel]);

  // 计算视口边界
  const viewportBounds = useMemo(() => {
    if (!layoutResult) return null;

    const { bounds } = layoutResult;
    const padding = 50;

    return {
      x: bounds.x - padding,
      y: bounds.y - padding,
      width: bounds.width + padding * 2,
      height: bounds.height + padding * 2
    };
  }, [layoutResult]);

  // 渲染分组
  const renderGroups = useCallback(() => {
    if (!layoutResult) return null;

    const GroupComponent = CustomGroupRenderer || GraphGroup;

    return layoutResult.groups.map((group) => {
      const isExpanded = expandedDataSources.has(group.dataSource.id);

      return (
        <GroupComponent
          key={group.dataSource.id}
          dataSource={group.dataSource}
          bounds={group.bounds}
          nodes={group.nodes}
          isExpanded={isExpanded}
          scale={zoomLevel}
          onToggleExpansion={onGroupToggle}
          onClick={onGroupClick}
          onContextMenu={onGroupContextMenu}
        />
      );
    });
  }, [layoutResult, expandedDataSources, zoomLevel, CustomGroupRenderer, onGroupToggle, onGroupClick, onGroupContextMenu]);

  // 渲染关系
  const renderRelations = useCallback(() => {
    if (!layoutResult) return null;

    const RelationComponent = CustomRelationRenderer || GraphRelationComponent;

    return visibleRelations.map((relation) => {
      const relationLayout = layoutResult.relations.find(r => r.relation.id === relation.id);
      if (!relationLayout) return null;

      const isSelected = selectedNodes.has(relation.id);

      return (
        <RelationComponent
          key={relation.id}
          relation={relation}
          sourcePosition={relationLayout.sourcePosition}
          targetPosition={relationLayout.targetPosition}
          path={relationLayout.path}
          isSelected={isSelected}
          scale={zoomLevel}
          onClick={onRelationClick}
          onDoubleClick={onRelationDoubleClick}
          onMouseEnter={onRelationMouseEnter}
          onMouseLeave={onRelationMouseLeave}
          onContextMenu={onRelationContextMenu}
        />
      );
    });
  }, [layoutResult, visibleRelations, selectedNodes, zoomLevel, CustomRelationRenderer, onRelationClick, onRelationDoubleClick, onRelationMouseEnter, onRelationMouseLeave, onRelationContextMenu]);

  // 渲染节点
  const renderNodes = useCallback(() => {
    if (!layoutResult) return null;

    const NodeComponent = CustomNodeRenderer || GraphNodeComponent;

    return visibleNodes.map((node) => {
      const nodeLayout = layoutResult.nodes.find(n => n.node.id === node.id);
      if (!nodeLayout) return null;

      const isSelected = selectedNodes.has(node.id);
      const isHovered = hoveredNode === node.id;

      return (
        <NodeComponent
          key={node.id}
          node={node}
          position={nodeLayout.position}
          isSelected={isSelected}
          isHovered={isHovered}
          scale={zoomLevel}
          onClick={onNodeClick}
          onDoubleClick={onNodeDoubleClick}
          onMouseEnter={onNodeMouseEnter}
          onMouseLeave={onNodeMouseLeave}
          onMouseDown={onNodeMouseDown}
          onContextMenu={onNodeContextMenu}
        />
      );
    });
  }, [layoutResult, visibleNodes, selectedNodes, hoveredNode, zoomLevel, CustomNodeRenderer, onNodeClick, onNodeDoubleClick, onNodeMouseEnter, onNodeMouseLeave, onNodeMouseDown, onNodeContextMenu]);

  // 渲染调试信息
  const renderDebugInfo = useCallback(() => {
    if (!showDebugInfo || !layoutResult) return null;

    return (
      <g className="graph-debug">
        {/* 渲染边界框 */}
        {showBounds && (
          <rect
            x={layoutResult.bounds.x}
            y={layoutResult.bounds.y}
            width={layoutResult.bounds.width}
            height={layoutResult.bounds.height}
            fill="none"
            stroke="red"
            strokeWidth={1 / zoomLevel}
            strokeDasharray={`${5 / zoomLevel},${5 / zoomLevel}`}
          />
        )}

        {/* 渲染网格 */}
        <defs>
          <pattern
            id="grid"
            width={50}
            height={50}
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 50 0 L 0 0 0 50"
              fill="none"
              stroke={themeConfig.colors.muted}
              strokeWidth={0.5 / zoomLevel}
              opacity={0.3}
            />
          </pattern>
        </defs>
        <rect
          x={layoutResult.bounds.x - 1000}
          y={layoutResult.bounds.y - 1000}
          width={layoutResult.bounds.width + 2000}
          height={layoutResult.bounds.height + 2000}
          fill="url(#grid)"
        />

        {/* 渲染统计信息 */}
        <text
          x={layoutResult.bounds.x + 10}
          y={layoutResult.bounds.y + 20}
          fill={themeConfig.colors.foreground}
          fontSize={12 / zoomLevel}
          fontFamily={themeConfig.typography.fontFamily}
        >
          节点: {visibleNodes.length} / {data.nodes.length}
        </text>
        <text
          x={layoutResult.bounds.x + 10}
          y={layoutResult.bounds.y + 35}
          fill={themeConfig.colors.foreground}
          fontSize={12 / zoomLevel}
          fontFamily={themeConfig.typography.fontFamily}
        >
          关系: {visibleRelations.length} / {data.relations.length}
        </text>
        <text
          x={layoutResult.bounds.x + 10}
          y={layoutResult.bounds.y + 50}
          fill={themeConfig.colors.foreground}
          fontSize={12 / zoomLevel}
          fontFamily={themeConfig.typography.fontFamily}
        >
          缩放: {(zoomLevel * 100).toFixed(0)}%
        </text>
      </g>
    );
  }, [showDebugInfo, showBounds, layoutResult, zoomLevel, themeConfig, visibleNodes.length, visibleRelations.length, data.nodes.length, data.relations.length]);

  // 处理画布事件
  const handleCanvasMouseDown = useCallback((event: React.MouseEvent<SVGSVGElement>) => {
    if (event.target === event.currentTarget) {
      onCanvasMouseDown?.(event);
    }
  }, [onCanvasMouseDown]);

  const handleCanvasClick = useCallback((event: React.MouseEvent<SVGSVGElement>) => {
    if (event.target === event.currentTarget) {
      onCanvasClick?.(event);
    }
  }, [onCanvasClick]);

  const handleCanvasDoubleClick = useCallback((event: React.MouseEvent<SVGSVGElement>) => {
    if (event.target === event.currentTarget) {
      onCanvasDoubleClick?.(event);
    }
  }, [onCanvasDoubleClick]);

  const handleCanvasContextMenu = useCallback((event: React.MouseEvent<SVGSVGElement>) => {
    if (event.target === event.currentTarget) {
      onCanvasContextMenu?.(event);
    }
  }, [onCanvasContextMenu]);

  if (!layoutResult || !viewportBounds) {
    return (
      <svg
        ref={ref}
        className="graph-canvas graph-canvas--empty"
        style={{
          width: '100%',
          height: '100%',
          background: themeConfig.colors.background
        }}
      >
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="middle"
          fill={themeConfig.colors.muted}
          fontSize={themeConfig.typography.fontSize.lg}
          fontFamily={themeConfig.typography.fontFamily}
        >
          暂无数据
        </text>
      </svg>
    );
  }

  return (
    <svg
      ref={ref}
      className="graph-canvas"
      style={{
        width: '100%',
        height: '100%',
        background: themeConfig.colors.background,
        cursor: enablePan ? 'grab' : 'default'
      }}
      viewBox={`${viewportBounds.x} ${viewportBounds.y} ${viewportBounds.width} ${viewportBounds.height}`}
      onMouseDown={handleCanvasMouseDown}
      onMouseMove={onCanvasMouseMove}
      onMouseUp={onCanvasMouseUp}
      onClick={handleCanvasClick}
      onDoubleClick={handleCanvasDoubleClick}
      onContextMenu={handleCanvasContextMenu}
    >
      {/* 定义渐变和滤镜 */}
      <defs>
        <linearGradient id="nodeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={themeConfig.colors.node.background} />
          <stop offset="100%" stopColor={themeConfig.colors.primary} stopOpacity={0.8} />
        </linearGradient>

        <filter id="nodeShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity={0.3} />
        </filter>

        <filter id="nodeGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>

        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon
            points="0 0, 10 3.5, 0 7"
            fill={themeConfig.colors.relation.stroke}
          />
        </marker>
      </defs>

      {/* 主要内容组 */}
      <g
        className="graph-content"
        transform={transform}
        style={{
          transition: animationConfig.enableLayoutAnimation
            ? `transform ${animationConfig.duration}ms ${animationConfig.easing}`
            : undefined
        }}
      >
        {/* 渲染分组（背景层） */}
        <g className="graph-groups">
          {renderGroups()}
        </g>

        {/* 渲染关系（中间层） */}
        <g className="graph-relations">
          {renderRelations()}
        </g>

        {/* 渲染节点（前景层） */}
        <g className="graph-nodes">
          {renderNodes()}
        </g>

        {/* 渲染调试信息（顶层） */}
        {renderDebugInfo()}
      </g>
    </svg>
  );
});

GraphCanvas.displayName = 'GraphCanvas';
