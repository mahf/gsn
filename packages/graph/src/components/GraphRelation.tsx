import React, { useMemo, useCallback } from 'react';
import { GraphRelation as CoreGraphRelation } from '../types/core';
import { RelationRenderProps } from '../types';

/**
 * 图谱关系组件
 * 负责渲染节点之间的关系连线
 */
export const GraphRelation: React.FC<RelationRenderProps> = ({
  relation,
  sourcePosition,
  targetPosition,
  path,
  isSelected = false,
  isHovered = false,
  scale = 1,
  onClick,
  onDoubleClick,
  onMouseEnter,
  onMouseLeave,
  onContextMenu,
  className,
  style
}) => {
  // 计算关系样式
  const relationStyle = useMemo(() => {
    const baseColor = relation.metadata?.color || '#666666';
    const strokeWidth = relation.metadata?.weight ? Math.max(1, relation.metadata.weight * 2) : 2;
    
    return {
      stroke: isSelected ? '#FF6B6B' : isHovered ? '#4A90E2' : baseColor,
      strokeWidth: (isSelected ? strokeWidth + 2 : isHovered ? strokeWidth + 1 : strokeWidth) / scale,
      opacity: isSelected ? 1 : isHovered ? 0.9 : 0.7
    };
  }, [relation.metadata?.color, relation.metadata?.weight, isSelected, isHovered, scale]);
  
  // 计算关系类型样式
  const relationPattern = useMemo(() => {
    switch (relation.type) {
      case 'dashed':
        return `${5 / scale},${5 / scale}`;
      case 'dotted':
        return `${2 / scale},${3 / scale}`;
      case 'double':
        return undefined; // 特殊处理
      default:
        return undefined; // 实线
    }
  }, [relation.type, scale]);
  
  // 计算文本位置和样式
  const textStyle = useMemo(() => {
    const midX = (sourcePosition.x + targetPosition.x) / 2;
    const midY = (sourcePosition.y + targetPosition.y) / 2;
    
    // 计算文本角度
    const dx = targetPosition.x - sourcePosition.x;
    const dy = targetPosition.y - sourcePosition.y;
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    
    // 调整角度使文本始终可读
    const adjustedAngle = angle > 90 || angle < -90 ? angle + 180 : angle;
    
    return {
      x: midX,
      y: midY,
      angle: adjustedAngle,
      fontSize: Math.max(10, 12 / scale)
    };
  }, [sourcePosition, targetPosition, scale]);
  
  // 计算箭头标记ID
  const arrowMarkerId = useMemo(() => {
    const colorHash = relation.metadata?.color?.replace('#', '') || '666666';
    return `arrowhead-${colorHash}-${isSelected ? 'selected' : isHovered ? 'hovered' : 'normal'}`;
  }, [relation.metadata?.color, isSelected, isHovered]);
  
  // 事件处理器
  const handleClick = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    onClick?.(relation, event);
  }, [relation, onClick]);
  
  const handleDoubleClick = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    onDoubleClick?.(relation, event);
  }, [relation, onDoubleClick]);
  
  const handleMouseEnter = useCallback((event: React.MouseEvent) => {
    onMouseEnter?.(relation, event);
  }, [relation, onMouseEnter]);
  
  const handleMouseLeave = useCallback((event: React.MouseEvent) => {
    onMouseLeave?.(relation, event);
  }, [relation, onMouseLeave]);
  
  const handleContextMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onContextMenu?.(relation, event);
  }, [relation, onContextMenu]);
  
  // 渲染箭头标记
  const renderArrowMarker = () => {
    return (
      <defs>
        <marker
          id={arrowMarkerId}
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
          markerUnits="strokeWidth"
        >
          <polygon
            points="0 0, 10 3.5, 0 7"
            fill={relationStyle.stroke}
          />
        </marker>
      </defs>
    );
  };
  
  // 渲染关系路径
  const renderRelationPath = () => {
    if (relation.type === 'double') {
      // 双线关系
      const offset = 2 / scale;
      return (
        <g>
          <path
            d={path}
            fill="none"
            stroke={relationStyle.stroke}
            strokeWidth={relationStyle.strokeWidth}
            opacity={relationStyle.opacity}
            markerEnd={`url(#${arrowMarkerId})`}
            transform={`translate(0, ${-offset})`}
          />
          <path
            d={path}
            fill="none"
            stroke={relationStyle.stroke}
            strokeWidth={relationStyle.strokeWidth}
            opacity={relationStyle.opacity}
            markerEnd={`url(#${arrowMarkerId})`}
            transform={`translate(0, ${offset})`}
          />
        </g>
      );
    }
    
    return (
      <path
        d={path}
        fill="none"
        stroke={relationStyle.stroke}
        strokeWidth={relationStyle.strokeWidth}
        strokeDasharray={relationPattern}
        opacity={relationStyle.opacity}
        markerEnd={`url(#${arrowMarkerId})`}
      />
    );
  };
  
  // 渲染关系标签
  const renderRelationLabel = () => {
    if (!relation.label) return null;
    
    return (
      <g className="relation-label">
        {/* 文本背景 */}
        <rect
          x={textStyle.x - (relation.label.length * textStyle.fontSize * 0.3)}
          y={textStyle.y - textStyle.fontSize / 2}
          width={relation.label.length * textStyle.fontSize * 0.6}
          height={textStyle.fontSize + 4}
          fill="white"
          stroke={relationStyle.stroke}
          strokeWidth={0.5 / scale}
          rx={2 / scale}
          ry={2 / scale}
          opacity={0.9}
        />
        
        {/* 文本内容 */}
        <text
          x={textStyle.x}
          y={textStyle.y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={textStyle.fontSize}
          fill={relationStyle.stroke}
          fontFamily="Arial, sans-serif"
          fontWeight={isSelected ? 'bold' : 'normal'}
          transform={`rotate(${textStyle.angle}, ${textStyle.x}, ${textStyle.y})`}
        >
          {relation.label}
        </text>
      </g>
    );
  };
  
  // 渲染关系属性指示器
  const renderPropertyIndicators = () => {
    if (!relation.metadata?.properties) return null;
    
    const indicators = [];
    const properties = relation.metadata.properties;
    
    // 权重指示器
    if (properties.weight !== undefined) {
      const weight = Math.max(0, Math.min(1, properties.weight));
      const indicatorWidth = 20 / scale;
      const indicatorHeight = 4 / scale;
      
      indicators.push(
        <g key="weight" className="weight-indicator">
          <rect
            x={textStyle.x - indicatorWidth / 2}
            y={textStyle.y + textStyle.fontSize + 5 / scale}
            width={indicatorWidth}
            height={indicatorHeight}
            fill="rgba(0,0,0,0.2)"
            rx={indicatorHeight / 2}
          />
          <rect
            x={textStyle.x - indicatorWidth / 2}
            y={textStyle.y + textStyle.fontSize + 5 / scale}
            width={indicatorWidth * weight}
            height={indicatorHeight}
            fill={relationStyle.stroke}
            rx={indicatorHeight / 2}
          />
        </g>
      );
    }
    
    // 置信度指示器
    if (properties.confidence !== undefined) {
      const confidence = Math.max(0, Math.min(1, properties.confidence));
      const radius = 3 / scale;
      
      indicators.push(
        <circle
          key="confidence"
          cx={textStyle.x + 15 / scale}
          cy={textStyle.y}
          r={radius}
          fill={`rgba(76, 175, 80, ${confidence})`}
          stroke="#4CAF50"
          strokeWidth={0.5 / scale}
        />
      );
    }
    
    return indicators;
  };
  
  // 渲染交互区域（用于更好的鼠标交互）
  const renderInteractionArea = () => {
    return (
      <path
        d={path}
        fill="none"
        stroke="transparent"
        strokeWidth={Math.max(10, relationStyle.strokeWidth * 3)}
        style={{ cursor: 'pointer' }}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onContextMenu={handleContextMenu}
      />
    );
  };
  
  // 渲染选择高亮
  const renderSelectionHighlight = () => {
    if (!isSelected && !isHovered) return null;
    
    return (
      <path
        d={path}
        fill="none"
        stroke={isSelected ? '#FF6B6B' : '#4A90E2'}
        strokeWidth={(relationStyle.strokeWidth + 4) / scale}
        opacity={0.3}
        strokeDasharray={relationPattern}
      />
    );
  };
  
  return (
    <g
      className={`graph-relation graph-relation--${relation.type} ${isSelected ? 'graph-relation--selected' : ''} ${isHovered ? 'graph-relation--hovered' : ''} ${className || ''}`}
      style={{
        transition: 'all 0.2s ease',
        ...style
      }}
    >
      {/* 箭头标记定义 */}
      {renderArrowMarker()}
      
      {/* 选择高亮 */}
      {renderSelectionHighlight()}
      
      {/* 关系路径 */}
      {renderRelationPath()}
      
      {/* 关系标签 */}
      {renderRelationLabel()}
      
      {/* 属性指示器 */}
      {renderPropertyIndicators()}
      
      {/* 交互区域 */}
      {renderInteractionArea()}
    </g>
  );
};

GraphRelation.displayName = 'GraphRelation';