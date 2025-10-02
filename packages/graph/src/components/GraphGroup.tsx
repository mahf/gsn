import React, { useMemo, useCallback } from 'react';
import { DataSource, GraphNode } from '../types/core';
import { GroupRenderProps } from '../types';

/**
 * 图谱分组组件
 * 负责渲染数据源分组的视觉表现
 */
export const GraphGroup: React.FC<GroupRenderProps> = ({
  dataSource,
  bounds,
  nodes,
  isExpanded = true,
  isCollapsed = false,
  scale = 1,
  onToggleExpansion,
  onClick,
  onContextMenu,
  className,
  style
}) => {
  // 计算分组样式
  const groupStyle = useMemo(() => {
    const baseColor = dataSource.metadata?.color || '#E3F2FD';
    const borderColor = dataSource.metadata?.borderColor || '#2196F3';
    
    return {
      fill: isExpanded ? baseColor : `${baseColor}80`, // 折叠时半透明
      stroke: borderColor,
      strokeWidth: 2 / scale,
      opacity: isCollapsed ? 0.5 : 1
    };
  }, [dataSource.metadata?.color, dataSource.metadata?.borderColor, isExpanded, isCollapsed, scale]);
  
  // 计算标题样式
  const titleStyle = useMemo(() => {
    const fontSize = Math.max(12, 14 / scale);
    return {
      fontSize,
      fontWeight: 'bold' as const,
      fill: dataSource.metadata?.textColor || '#1976D2'
    };
  }, [scale, dataSource.metadata?.textColor]);
  
  // 计算统计信息
  const statistics = useMemo(() => {
    const totalNodes = nodes.length;
    const nodeTypes = new Set(nodes.map(node => node.type)).size;
    
    return {
      totalNodes,
      nodeTypes,
      description: dataSource.description || `${totalNodes} 个节点，${nodeTypes} 种类型`
    };
  }, [nodes, dataSource.description]);
  
  // 计算标题区域高度
  const headerHeight = useMemo(() => {
    return Math.max(30, 35 / scale);
  }, [scale]);
  
  // 事件处理器
  const handleClick = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    onClick?.(dataSource, event);
  }, [dataSource, onClick]);
  
  const handleToggleExpansion = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    onToggleExpansion?.(dataSource.id);
  }, [dataSource.id, onToggleExpansion]);
  
  const handleContextMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onContextMenu?.(dataSource, event);
  }, [dataSource, onContextMenu]);
  
  // 渲染分组背景
  const renderGroupBackground = () => {
    const { x, y, width, height } = bounds;
    const cornerRadius = Math.min(8 / scale, width / 10, height / 10);
    
    return (
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={cornerRadius}
        ry={cornerRadius}
        fill={groupStyle.fill}
        stroke={groupStyle.stroke}
        strokeWidth={groupStyle.strokeWidth}
        strokeDasharray={isCollapsed ? `${5 / scale},${5 / scale}` : undefined}
        opacity={groupStyle.opacity}
        filter="url(#groupShadow)"
      />
    );
  };
  
  // 渲染分组标题栏
  const renderGroupHeader = () => {
    const { x, y, width } = bounds;
    const cornerRadius = Math.min(8 / scale, width / 10);
    
    return (
      <g className="group-header">
        {/* 标题背景 */}
        <rect
          x={x}
          y={y}
          width={width}
          height={headerHeight}
          rx={cornerRadius}
          ry={cornerRadius}
          fill={groupStyle.stroke}
          opacity={0.1}
        />
        
        {/* 展开/折叠按钮 */}
        <g
          className="group-toggle"
          transform={`translate(${x + 10 / scale}, ${y + headerHeight / 2})`}
          style={{ cursor: 'pointer' }}
          onClick={handleToggleExpansion}
        >
          <circle
            cx={0}
            cy={0}
            r={6 / scale}
            fill={groupStyle.stroke}
            opacity={0.8}
          />
          <text
            x={0}
            y={0}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={10 / scale}
            fill="white"
            fontFamily="Arial, sans-serif"
          >
            {isExpanded ? '−' : '+'}
          </text>
        </g>
        
        {/* 分组标题 */}
        <text
          x={x + 25 / scale}
          y={y + headerHeight / 2}
          textAnchor="start"
          dominantBaseline="middle"
          fontSize={titleStyle.fontSize}
          fontWeight={titleStyle.fontWeight}
          fill={titleStyle.fill}
          fontFamily="Arial, sans-serif"
        >
          {dataSource.name}
        </text>
        
        {/* 节点数量 */}
        <text
          x={x + width - 10 / scale}
          y={y + headerHeight / 2}
          textAnchor="end"
          dominantBaseline="middle"
          fontSize={titleStyle.fontSize * 0.8}
          fill={titleStyle.fill}
          fontFamily="Arial, sans-serif"
          opacity={0.7}
        >
          {statistics.totalNodes}
        </text>
      </g>
    );
  };
  
  // 渲染分组描述
  const renderGroupDescription = () => {
    if (!isExpanded || !statistics.description) return null;
    
    const { x, y, width } = bounds;
    const descriptionY = y + headerHeight + 10 / scale;
    const maxWidth = width - 20 / scale;
    const fontSize = titleStyle.fontSize * 0.8;
    
    // 简单的文本换行
    const words = statistics.description.split(' ');
    const lines: string[] = [];
    let currentLine = '';
    const maxCharsPerLine = Math.floor(maxWidth / (fontSize * 0.6));
    
    for (const word of words) {
      if ((currentLine + word).length <= maxCharsPerLine) {
        currentLine += (currentLine ? ' ' : '') + word;
      } else {
        if (currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          lines.push(word);
        }
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
    
    return (
      <g className="group-description">
        {lines.slice(0, 2).map((line, index) => (
          <text
            key={index}
            x={x + 10 / scale}
            y={descriptionY + index * (fontSize * 1.2)}
            fontSize={fontSize}
            fill={titleStyle.fill}
            fontFamily="Arial, sans-serif"
            opacity={0.6}
          >
            {line}
          </text>
        ))}
      </g>
    );
  };
  
  // 渲染分组统计信息
  const renderGroupStatistics = () => {
    if (!isExpanded) return null;
    
    const { x, y, width, height } = bounds;
    const statsY = y + height - 20 / scale;
    const fontSize = titleStyle.fontSize * 0.7;
    
    return (
      <g className="group-statistics">
        {/* 节点类型统计 */}
        <text
          x={x + 10 / scale}
          y={statsY}
          fontSize={fontSize}
          fill={titleStyle.fill}
          fontFamily="Arial, sans-serif"
          opacity={0.5}
        >
          {statistics.nodeTypes} 种类型
        </text>
        
        {/* 数据源状态 */}
        {dataSource.metadata?.status && (
          <g transform={`translate(${x + width - 30 / scale}, ${statsY - 5 / scale})`}>
            <circle
              cx={0}
              cy={0}
              r={3 / scale}
              fill={getStatusColor(dataSource.metadata.status)}
            />
            <text
              x={-15 / scale}
              y={0}
              textAnchor="end"
              dominantBaseline="middle"
              fontSize={fontSize}
              fill={titleStyle.fill}
              fontFamily="Arial, sans-serif"
              opacity={0.5}
            >
              {dataSource.metadata.status}
            </text>
          </g>
        )}
      </g>
    );
  };
  
  // 渲染分组装饰
  const renderGroupDecorations = () => {
    if (!isExpanded) return null;
    
    const { x, y, width, height } = bounds;
    
    return (
      <g className="group-decorations">
        {/* 左侧装饰线 */}
        <line
          x1={x + 2 / scale}
          y1={y + headerHeight}
          x2={x + 2 / scale}
          y2={y + height - 10 / scale}
          stroke={groupStyle.stroke}
          strokeWidth={3 / scale}
          opacity={0.3}
        />
        
        {/* 右上角图标 */}
        {dataSource.metadata?.icon && (
          <text
            x={x + width - 25 / scale}
            y={y + 15 / scale}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={12 / scale}
            fill={titleStyle.fill}
            fontFamily="Arial, sans-serif"
            opacity={0.6}
          >
            {dataSource.metadata.icon}
          </text>
        )}
      </g>
    );
  };
  
  // 获取状态颜色
  function getStatusColor(status: string): string {
    const statusColors = {
      active: '#4CAF50',
      inactive: '#9E9E9E',
      error: '#F44336',
      warning: '#FF9800',
      pending: '#2196F3'
    };
    return statusColors[status as keyof typeof statusColors] || '#9E9E9E';
  }
  
  // 渲染折叠状态的简化视图
  const renderCollapsedView = () => {
    if (!isCollapsed) return null;
    
    const { x, y, width } = bounds;
    const collapsedHeight = headerHeight + 10 / scale;
    
    return (
      <g className="group-collapsed">
        <rect
          x={x}
          y={y}
          width={width}
          height={collapsedHeight}
          rx={4 / scale}
          ry={4 / scale}
          fill={groupStyle.fill}
          stroke={groupStyle.stroke}
          strokeWidth={groupStyle.strokeWidth}
          strokeDasharray={`${3 / scale},${3 / scale}`}
          opacity={0.6}
        />
        
        <text
          x={x + width / 2}
          y={y + collapsedHeight / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={titleStyle.fontSize * 0.9}
          fill={titleStyle.fill}
          fontFamily="Arial, sans-serif"
        >
          {dataSource.name} ({statistics.totalNodes})
        </text>
      </g>
    );
  };
  
  return (
    <g
      className={`graph-group ${isExpanded ? 'graph-group--expanded' : ''} ${isCollapsed ? 'graph-group--collapsed' : ''} ${className || ''}`}
      style={{
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        ...style
      }}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
    >
      {/* 阴影滤镜定义 */}
      <defs>
        <filter id="groupShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity={0.2} />
        </filter>
      </defs>
      
      {/* 折叠视图 */}
      {renderCollapsedView()}
      
      {/* 展开视图 */}
      {!isCollapsed && (
        <>
          {/* 分组背景 */}
          {renderGroupBackground()}
          
          {/* 分组标题栏 */}
          {renderGroupHeader()}
          
          {/* 分组描述 */}
          {renderGroupDescription()}
          
          {/* 分组装饰 */}
          {renderGroupDecorations()}
          
          {/* 分组统计信息 */}
          {renderGroupStatistics()}
        </>
      )}
    </g>
  );
};

GraphGroup.displayName = 'GraphGroup';