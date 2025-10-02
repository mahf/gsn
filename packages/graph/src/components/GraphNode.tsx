import React, { useMemo, useCallback } from 'react';
import { GraphNode as CoreGraphNode } from '../types/core';
import { NodeRenderProps } from '../types';

/**
 * 图谱节点组件
 * 负责渲染单个节点的视觉表现
 */
export const GraphNode: React.FC<NodeRenderProps> = ({
  node,
  position,
  isSelected = false,
  isHovered = false,
  isDragging = false,
  scale = 1,
  onClick,
  onDoubleClick,
  onMouseEnter,
  onMouseLeave,
  onMouseDown,
  onContextMenu,
  className,
  style
}) => {
  // 计算节点尺寸
  const nodeSize = useMemo(() => {
    const baseSize = 60;
    const minSize = 40;
    const maxSize = 100;
    
    // 根据节点重要性调整大小
    let size = baseSize;
    if (node.metadata?.importance === 'high') {
      size = maxSize;
    } else if (node.metadata?.importance === 'low') {
      size = minSize;
    }
    
    return {
      width: size,
      height: size,
      radius: size / 2
    };
  }, [node.metadata?.importance]);
  
  // 计算节点颜色
  const nodeColors = useMemo(() => {
    const baseColor = node.metadata?.color || '#4A90E2';
    
    return {
      fill: isSelected ? '#FF6B6B' : isHovered ? '#5BA0F2' : baseColor,
      stroke: isSelected ? '#FF5252' : isHovered ? '#4A90E2' : '#E0E0E0',
      text: '#FFFFFF'
    };
  }, [node.metadata?.color, isSelected, isHovered]);
  
  // 计算文本样式
  const textStyle = useMemo(() => {
    const fontSize = Math.max(10, 12 / scale);
    const maxWidth = nodeSize.width - 10;
    
    return {
      fontSize,
      maxWidth,
      lineHeight: fontSize * 1.2
    };
  }, [scale, nodeSize.width]);
  
  // 处理文本换行
  const formatText = useCallback((text: string, maxWidth: number, fontSize: number) => {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';
    
    // 简单的文本换行逻辑
    const avgCharWidth = fontSize * 0.6;
    const maxCharsPerLine = Math.floor(maxWidth / avgCharWidth);
    
    for (const word of words) {
      if ((currentLine + word).length <= maxCharsPerLine) {
        currentLine += (currentLine ? ' ' : '') + word;
      } else {
        if (currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          // 单词太长，强制截断
          lines.push(word.substring(0, maxCharsPerLine));
          currentLine = word.substring(maxCharsPerLine);
        }
      }
    }
    
    if (currentLine) {
      lines.push(currentLine);
    }
    
    // 限制最大行数
    return lines.slice(0, 3);
  }, []);
  
  // 格式化节点标题
  const titleLines = useMemo(() => {
    return formatText(node.label, textStyle.maxWidth, textStyle.fontSize);
  }, [node.label, textStyle.maxWidth, textStyle.fontSize, formatText]);
  
  // 事件处理器
  const handleClick = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    onClick?.(node, event);
  }, [node, onClick]);
  
  const handleDoubleClick = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    onDoubleClick?.(node, event);
  }, [node, onDoubleClick]);
  
  const handleMouseEnter = useCallback((event: React.MouseEvent) => {
    onMouseEnter?.(node, event);
  }, [node, onMouseEnter]);
  
  const handleMouseLeave = useCallback((event: React.MouseEvent) => {
    onMouseLeave?.(node, event);
  }, [node, onMouseLeave]);
  
  const handleMouseDown = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    onMouseDown?.(node, event);
  }, [node, onMouseDown]);
  
  const handleContextMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onContextMenu?.(node, event);
  }, [node, onContextMenu]);
  
  // 计算变换
  const transform = `translate(${position.x}, ${position.y})`;
  
  // 计算节点形状
  const renderNodeShape = () => {
    const { width, height, radius } = nodeSize;
    
    switch (node.type) {
      case 'circle':
        return (
          <circle
            cx={0}
            cy={0}
            r={radius}
            fill={nodeColors.fill}
            stroke={nodeColors.stroke}
            strokeWidth={isSelected ? 3 : isHovered ? 2 : 1}
            filter={isSelected ? 'url(#nodeGlow)' : 'url(#nodeShadow)'}
          />
        );
      
      case 'diamond':
        return (
          <polygon
            points={`0,${-radius} ${radius},0 0,${radius} ${-radius},0`}
            fill={nodeColors.fill}
            stroke={nodeColors.stroke}
            strokeWidth={isSelected ? 3 : isHovered ? 2 : 1}
            filter={isSelected ? 'url(#nodeGlow)' : 'url(#nodeShadow)'}
          />
        );
      
      case 'hexagon':
        const hexRadius = radius;
        const hexPoints = [];
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          const x = hexRadius * Math.cos(angle);
          const y = hexRadius * Math.sin(angle);
          hexPoints.push(`${x},${y}`);
        }
        return (
          <polygon
            points={hexPoints.join(' ')}
            fill={nodeColors.fill}
            stroke={nodeColors.stroke}
            strokeWidth={isSelected ? 3 : isHovered ? 2 : 1}
            filter={isSelected ? 'url(#nodeGlow)' : 'url(#nodeShadow)'}
          />
        );
      
      default: // rectangle
        return (
          <rect
            x={-width / 2}
            y={-height / 2}
            width={width}
            height={height}
            rx={8}
            ry={8}
            fill={nodeColors.fill}
            stroke={nodeColors.stroke}
            strokeWidth={isSelected ? 3 : isHovered ? 2 : 1}
            filter={isSelected ? 'url(#nodeGlow)' : 'url(#nodeShadow)'}
          />
        );
    }
  };
  
  // 渲染节点图标
  const renderNodeIcon = () => {
    if (!node.metadata?.icon) return null;
    
    const iconSize = Math.min(nodeSize.width, nodeSize.height) * 0.3;
    
    return (
      <text
        x={0}
        y={-textStyle.fontSize / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={iconSize}
        fill={nodeColors.text}
        fontFamily="Arial, sans-serif"
      >
        {node.metadata.icon}
      </text>
    );
  };
  
  // 渲染节点文本
  const renderNodeText = () => {
    const startY = node.metadata?.icon ? textStyle.fontSize : -(titleLines.length - 1) * textStyle.lineHeight / 2;
    
    return (
      <g className="node-text">
        {titleLines.map((line, index) => (
          <text
            key={index}
            x={0}
            y={startY + index * textStyle.lineHeight}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={textStyle.fontSize}
            fill={nodeColors.text}
            fontFamily="Arial, sans-serif"
            fontWeight={isSelected ? 'bold' : 'normal'}
          >
            {line}
          </text>
        ))}
        
        {/* 渲染节点描述 */}
        {node.description && titleLines.length <= 2 && (
          <text
            x={0}
            y={startY + titleLines.length * textStyle.lineHeight + 5}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={textStyle.fontSize * 0.8}
            fill={nodeColors.text}
            fontFamily="Arial, sans-serif"
            opacity={0.8}
          >
            {node.description.length > 20 
              ? node.description.substring(0, 20) + '...' 
              : node.description
            }
          </text>
        )}
      </g>
    );
  };
  
  // 渲染节点状态指示器
  const renderStatusIndicator = () => {
    if (!node.metadata?.status) return null;
    
    const indicatorSize = 8;
    const indicatorX = nodeSize.width / 2 - indicatorSize;
    const indicatorY = -nodeSize.height / 2 + indicatorSize;
    
    const statusColors = {
      active: '#4CAF50',
      inactive: '#9E9E9E',
      error: '#F44336',
      warning: '#FF9800'
    };
    
    return (
      <circle
        cx={indicatorX}
        cy={indicatorY}
        r={indicatorSize / 2}
        fill={statusColors[node.metadata.status as keyof typeof statusColors] || '#9E9E9E'}
        stroke="white"
        strokeWidth={1}
      />
    );
  };
  
  // 渲染连接点
  const renderConnectionPoints = () => {
    if (!isHovered && !isSelected) return null;
    
    const pointSize = 4;
    const points = [
      { x: 0, y: -nodeSize.height / 2 }, // top
      { x: nodeSize.width / 2, y: 0 },   // right
      { x: 0, y: nodeSize.height / 2 },  // bottom
      { x: -nodeSize.width / 2, y: 0 }   // left
    ];
    
    return (
      <g className="connection-points">
        {points.map((point, index) => (
          <circle
            key={index}
            cx={point.x}
            cy={point.y}
            r={pointSize}
            fill="#2196F3"
            stroke="white"
            strokeWidth={1}
            opacity={0.8}
          />
        ))}
      </g>
    );
  };
  
  return (
    <g
      className={`graph-node graph-node--${node.type} ${isSelected ? 'graph-node--selected' : ''} ${isHovered ? 'graph-node--hovered' : ''} ${isDragging ? 'graph-node--dragging' : ''} ${className || ''}`}
      transform={transform}
      style={{
        cursor: 'pointer',
        transition: isDragging ? 'none' : 'all 0.2s ease',
        ...style
      }}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onContextMenu={handleContextMenu}
    >
      {/* 节点形状 */}
      {renderNodeShape()}
      
      {/* 节点图标 */}
      {renderNodeIcon()}
      
      {/* 节点文本 */}
      {renderNodeText()}
      
      {/* 状态指示器 */}
      {renderStatusIndicator()}
      
      {/* 连接点 */}
      {renderConnectionPoints()}
    </g>
  );
};

GraphNode.displayName = 'GraphNode';