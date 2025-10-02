import React, { useRef, useEffect, useMemo } from 'react';
import { GraphMinimapProps } from '../../types';
import { GraphNode, GraphRelation } from '../../types/core';

/**
 * 图谱小地图组件
 */
export const GraphMinimap: React.FC<GraphMinimapProps> = ({
  nodes,
  relations,
  viewport,
  onViewportChange,
  width = 200,
  height = 150,
  position = 'bottom-right',
  showNodes = true,
  showRelations = true,
  showViewport = true,
  nodeColor = '#4A90E2',
  relationColor = '#999999',
  viewportColor = '#FF6B6B',
  backgroundColor = '#FFFFFF',
  borderColor = '#E0E0E0',
  className,
  style
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const viewportRectRef = useRef<SVGRectElement>(null);
  const isDraggingRef = useRef(false);
  
  const baseClass = 'graph-minimap';
  const classes = [
    baseClass,
    `${baseClass}--${position}`,
    className
  ].filter(Boolean).join(' ');

  // 计算图谱边界
  const graphBounds = useMemo(() => {
    if (!nodes.length) {
      return { minX: 0, minY: 0, maxX: width, maxY: height };
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    nodes.forEach(node => {
      const { x = 0, y = 0, width: nodeWidth = 60, height: nodeHeight = 40 } = node.layout || {};
      const halfWidth = nodeWidth / 2;
      const halfHeight = nodeHeight / 2;
      
      minX = Math.min(minX, x - halfWidth);
      minY = Math.min(minY, y - halfHeight);
      maxX = Math.max(maxX, x + halfWidth);
      maxY = Math.max(maxY, y + halfHeight);
    });

    // 添加边距
    const margin = 50;
    return {
      minX: minX - margin,
      minY: minY - margin,
      maxX: maxX + margin,
      maxY: maxY + margin
    };
  }, [nodes, width, height]);

  // 计算缩放比例
  const scale = useMemo(() => {
    const graphWidth = graphBounds.maxX - graphBounds.minX;
    const graphHeight = graphBounds.maxY - graphBounds.minY;
    
    if (graphWidth === 0 || graphHeight === 0) {
      return 1;
    }
    
    const scaleX = width / graphWidth;
    const scaleY = height / graphHeight;
    
    return Math.min(scaleX, scaleY, 1);
  }, [graphBounds, width, height]);

  // 坐标转换函数
  const transformPoint = useMemo(() => {
    return (x: number, y: number) => {
      const transformedX = (x - graphBounds.minX) * scale;
      const transformedY = (y - graphBounds.minY) * scale;
      return { x: transformedX, y: transformedY };
    };
  }, [graphBounds, scale]);

  // 反向坐标转换
  const inverseTransformPoint = useMemo(() => {
    return (x: number, y: number) => {
      const originalX = (x / scale) + graphBounds.minX;
      const originalY = (y / scale) + graphBounds.minY;
      return { x: originalX, y: originalY };
    };
  }, [graphBounds, scale]);

  // 计算视口矩形
  const viewportRect = useMemo(() => {
    if (!viewport) {
      return { x: 0, y: 0, width: 0, height: 0 };
    }

    const topLeft = transformPoint(viewport.x, viewport.y);
    const bottomRight = transformPoint(
      viewport.x + viewport.width,
      viewport.y + viewport.height
    );

    return {
      x: topLeft.x,
      y: topLeft.y,
      width: bottomRight.x - topLeft.x,
      height: bottomRight.y - topLeft.y
    };
  }, [viewport, transformPoint]);

  // 处理鼠标事件
  const handleMouseDown = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!onViewportChange || !viewport) return;
    
    event.preventDefault();
    isDraggingRef.current = true;
    
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const originalPoint = inverseTransformPoint(x, y);
    
    // 将视口中心移动到点击位置
    const newViewport = {
      ...viewport,
      x: originalPoint.x - viewport.width / 2,
      y: originalPoint.y - viewport.height / 2
    };
    
    onViewportChange(newViewport);
  };

  const handleMouseMove = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!isDraggingRef.current || !onViewportChange || !viewport) return;
    
    event.preventDefault();
    
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const originalPoint = inverseTransformPoint(x, y);
    
    const newViewport = {
      ...viewport,
      x: originalPoint.x - viewport.width / 2,
      y: originalPoint.y - viewport.height / 2
    };
    
    onViewportChange(newViewport);
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // 添加全局鼠标事件监听
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleGlobalMouseMove = (event: MouseEvent) => {
      if (!isDraggingRef.current || !onViewportChange || !viewport || !svgRef.current) return;
      
      const rect = svgRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      
      const originalPoint = inverseTransformPoint(x, y);
      
      const newViewport = {
        ...viewport,
        x: originalPoint.x - viewport.width / 2,
        y: originalPoint.y - viewport.height / 2
      };
      
      onViewportChange(newViewport);
    };

    document.addEventListener('mouseup', handleGlobalMouseUp);
    document.addEventListener('mousemove', handleGlobalMouseMove);

    return () => {
      document.removeEventListener('mouseup', handleGlobalMouseUp);
      document.removeEventListener('mousemove', handleGlobalMouseMove);
    };
  }, [viewport, onViewportChange, inverseTransformPoint]);

  return (
    <div 
      className={classes} 
      style={{
        width,
        height,
        backgroundColor,
        border: `1px solid ${borderColor}`,
        borderRadius: '4px',
        overflow: 'hidden',
        ...style
      }}
    >
      <svg
        ref={svgRef}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ cursor: isDraggingRef.current ? 'grabbing' : 'grab' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {/* 背景 */}
        <rect
          width={width}
          height={height}
          fill={backgroundColor}
        />

        {/* 关系线 */}
        {showRelations && relations.map(relation => {
          const sourceNode = nodes.find(n => n.id === relation.sourceId);
          const targetNode = nodes.find(n => n.id === relation.targetId);
          
          if (!sourceNode?.layout || !targetNode?.layout) return null;
          
          const source = transformPoint(sourceNode.layout.x || 0, sourceNode.layout.y || 0);
          const target = transformPoint(targetNode.layout.x || 0, targetNode.layout.y || 0);
          
          return (
            <line
              key={relation.id}
              x1={source.x}
              y1={source.y}
              x2={target.x}
              y2={target.y}
              stroke={relationColor}
              strokeWidth={1}
              opacity={0.6}
            />
          );
        })}

        {/* 节点 */}
        {showNodes && nodes.map(node => {
          if (!node.layout) return null;
          
          const point = transformPoint(node.layout.x || 0, node.layout.y || 0);
          const nodeSize = Math.max(2, (node.layout.width || 60) * scale * 0.1);
          
          return (
            <circle
              key={node.id}
              cx={point.x}
              cy={point.y}
              r={nodeSize}
              fill={nodeColor}
              opacity={0.8}
            />
          );
        })}

        {/* 视口矩形 */}
        {showViewport && viewport && (
          <rect
            ref={viewportRectRef}
            x={viewportRect.x}
            y={viewportRect.y}
            width={viewportRect.width}
            height={viewportRect.height}
            fill="none"
            stroke={viewportColor}
            strokeWidth={2}
            opacity={0.8}
            rx={2}
          />
        )}
      </svg>
      
      {/* 标题 */}
      <div className={`${baseClass}__title`}>
        小地图
      </div>
    </div>
  );
};

export default GraphMinimap;