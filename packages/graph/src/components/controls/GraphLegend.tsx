import React, { useMemo } from 'react';
import { GraphLegendProps } from '../../types';
import { GraphNode, GraphRelation, DataSourceId } from '../../types/core';

/**
 * 图例项类型
 */
type LegendItem = {
  key: string;
  label: string;
  color: string;
  shape?: 'circle' | 'diamond' | 'hexagon' | 'rectangle' | 'line';
  lineStyle?: 'solid' | 'dashed' | 'dotted' | 'double';
  count: number;
};

/**
 * 图例分组
 */
type LegendGroup = {
  key: string;
  label: string;
  items: LegendItem[];
};

/**
 * 图谱图例组件
 */
export const GraphLegend: React.FC<GraphLegendProps> = ({
  nodes,
  relations,
  getNodeColor,
  getRelationColor,
  getDataSourceColor,
  showNodeTypes = true,
  showRelationTypes = true,
  showDataSources = true,
  position = 'bottom-right',
  orientation = 'vertical',
  collapsible = true,
  defaultExpanded = true,
  maxHeight = 300,
  theme = 'light',
  className,
  style
}) => {
  const [isExpanded, setIsExpanded] = React.useState(defaultExpanded);
  
  const baseClass = 'graph-legend';
  const classes = [
    baseClass,
    `${baseClass}--${position}`,
    `${baseClass}--${orientation}`,
    `${baseClass}--${theme}`,
    isExpanded ? `${baseClass}--expanded` : `${baseClass}--collapsed`,
    className
  ].filter(Boolean).join(' ');

  // 统计节点类型
  const nodeTypeStats = useMemo(() => {
    const stats = new Map<string, { count: number; shape: string }>>();
    nodes.forEach(node => {
      const type = node.type || 'unknown';
      const existing = stats.get(type) || { count: 0, shape: node.shape || 'circle' };
      stats.set(type, {
        count: existing.count + 1,
        shape: existing.shape
      });
    });
    return stats;
  }, [nodes]);

  // 统计关系类型
  const relationTypeStats = useMemo(() => {
    const stats = new Map<string, { count: number; style: string }>>();
    relations.forEach(relation => {
      const type = relation.type || 'unknown';
      const existing = stats.get(type) || { count: 0, style: relation.style || 'solid' };
      stats.set(type, {
        count: existing.count + 1,
        style: existing.style
      });
    });
    return stats;
  }, [relations]);

  // 统计数据源
  const dataSourceStats = useMemo(() => {
    const stats = new Map<DataSourceId, number>();
    nodes.forEach(node => {
      const dataSource = node.dataSourceId;
      stats.set(dataSource, (stats.get(dataSource) || 0) + 1);
    });
    return stats;
  }, [nodes]);

  // 构建图例分组
  const legendGroups = useMemo((): LegendGroup[] => {
    const groups: LegendGroup[] = [];

    // 节点类型图例
    if (showNodeTypes && nodeTypeStats.size > 0) {
      const items: LegendItem[] = Array.from(nodeTypeStats.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([type, { count, shape }]) => ({
          key: type,
          label: type,
          color: getNodeColor ? getNodeColor(type) : '#1890ff',
          shape: shape as any,
          count
        }));

      groups.push({
        key: 'nodeTypes',
        label: '节点类型',
        items
      });
    }

    // 关系类型图例
    if (showRelationTypes && relationTypeStats.size > 0) {
      const items: LegendItem[] = Array.from(relationTypeStats.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([type, { count, style }]) => ({
          key: type,
          label: type,
          color: getRelationColor ? getRelationColor(type) : '#666666',
          shape: 'line',
          lineStyle: style as any,
          count
        }));

      groups.push({
        key: 'relationTypes',
        label: '关系类型',
        items
      });
    }

    // 数据源图例
    if (showDataSources && dataSourceStats.size > 0) {
      const items: LegendItem[] = Array.from(dataSourceStats.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([dataSource, count]) => ({
          key: dataSource,
          label: dataSource,
          color: getDataSourceColor ? getDataSourceColor(dataSource) : '#52c41a',
          shape: 'rectangle',
          count
        }));

      groups.push({
        key: 'dataSources',
        label: '数据源',
        items
      });
    }

    return groups;
  }, [nodeTypeStats, relationTypeStats, dataSourceStats, getNodeColor, getRelationColor, getDataSourceColor, showNodeTypes, showRelationTypes, showDataSources]);

  // 渲染图例项图标
  const renderLegendIcon = (item: LegendItem) => {
    const iconSize = 16;
    const iconProps = {
      width: iconSize,
      height: iconSize,
      fill: item.color,
      stroke: item.color
    };

    switch (item.shape) {
      case 'circle':
        return (
          <svg {...iconProps}>
            <circle cx={iconSize / 2} cy={iconSize / 2} r={iconSize / 2 - 1} fill={item.color} />
          </svg>
        );

      case 'diamond':
        return (
          <svg {...iconProps}>
            <polygon 
              points={`${iconSize / 2},1 ${iconSize - 1},${iconSize / 2} ${iconSize / 2},${iconSize - 1} 1,${iconSize / 2}`}
              fill={item.color}
            />
          </svg>
        );

      case 'hexagon':
        const hexPoints = [];
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          const x = iconSize / 2 + (iconSize / 2 - 1) * Math.cos(angle);
          const y = iconSize / 2 + (iconSize / 2 - 1) * Math.sin(angle);
          hexPoints.push(`${x},${y}`);
        }
        return (
          <svg {...iconProps}>
            <polygon points={hexPoints.join(' ')} fill={item.color} />
          </svg>
        );

      case 'rectangle':
        return (
          <svg {...iconProps}>
            <rect x={1} y={1} width={iconSize - 2} height={iconSize - 2} fill={item.color} />
          </svg>
        );

      case 'line':
        const strokeDasharray = {
          solid: 'none',
          dashed: '4,2',
          dotted: '2,2',
          double: 'none'
        }[item.lineStyle || 'solid'];

        if (item.lineStyle === 'double') {
          return (
            <svg {...iconProps}>
              <line x1={2} y1={iconSize / 2 - 1} x2={iconSize - 2} y2={iconSize / 2 - 1} stroke={item.color} strokeWidth={1} />
              <line x1={2} y1={iconSize / 2 + 1} x2={iconSize - 2} y2={iconSize / 2 + 1} stroke={item.color} strokeWidth={1} />
            </svg>
          );
        }

        return (
          <svg {...iconProps}>
            <line 
              x1={2} 
              y1={iconSize / 2} 
              x2={iconSize - 2} 
              y2={iconSize / 2} 
              stroke={item.color} 
              strokeWidth={2}
              strokeDasharray={strokeDasharray}
            />
          </svg>
        );

      default:
        return (
          <svg {...iconProps}>
            <circle cx={iconSize / 2} cy={iconSize / 2} r={iconSize / 2 - 1} fill={item.color} />
          </svg>
        );
    }
  };

  if (legendGroups.length === 0) {
    return null;
  }

  return (
    <div className={classes} style={style}>
      {/* 头部 */}
      <div className={`${baseClass}__header`}>
        <div className={`${baseClass}__title`}>
          图例
        </div>
        
        {collapsible && (
          <button
            className={`${baseClass}__toggle-button`}
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? "收起" : "展开"}
          >
            <svg 
              width="12" 
              height="12" 
              viewBox="0 0 12 12" 
              fill="currentColor"
              style={{ 
                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease'
              }}
            >
              <path d="M3 4.5L6 7.5L9 4.5"/>
            </svg>
          </button>
        )}
      </div>

      {/* 内容 */}
      {isExpanded && (
        <div 
          className={`${baseClass}__content`}
          style={{ maxHeight }}
        >
          {legendGroups.map((group, groupIndex) => (
            <div key={group.key} className={`${baseClass}__group`}>
              {legendGroups.length > 1 && (
                <div className={`${baseClass}__group-title`}>
                  {group.label}
                </div>
              )}
              
              <div className={`${baseClass}__group-items`}>
                {group.items.map(item => (
                  <div key={item.key} className={`${baseClass}__item`}>
                    <div className={`${baseClass}__item-icon`}>
                      {renderLegendIcon(item)}
                    </div>
                    
                    <div className={`${baseClass}__item-content`}>
                      <span className={`${baseClass}__item-label`}>
                        {item.label}
                      </span>
                      <span className={`${baseClass}__item-count`}>
                        ({item.count})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              
              {groupIndex < legendGroups.length - 1 && (
                <div className={`${baseClass}__group-separator`} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GraphLegend;