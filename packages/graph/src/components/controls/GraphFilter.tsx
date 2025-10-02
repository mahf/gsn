import React, { useState, useMemo } from 'react';
import { GraphFilterProps } from '../../types';
import { GraphNode, GraphRelation, DataSourceId } from '../../types/core';

/**
 * 过滤器选项类型
 */
type FilterOption = {
  value: string;
  label: string;
  count: number;
  enabled: boolean;
};

/**
 * 过滤器分组
 */
type FilterGroup = {
  key: string;
  label: string;
  options: FilterOption[];
  expanded: boolean;
};

/**
 * 图谱过滤器组件
 */
export const GraphFilter: React.FC<GraphFilterProps> = ({
  nodes,
  relations,
  filters,
  onFiltersChange,
  showNodeTypes = true,
  showRelationTypes = true,
  showDataSources = true,
  showIsolatedNodes = true,
  position = 'left',
  collapsible = true,
  defaultExpanded = true,
  maxHeight = 400,
  theme = 'light',
  className,
  style
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(['nodeTypes', 'relationTypes', 'dataSources']));
  
  const baseClass = 'graph-filter';
  const classes = [
    baseClass,
    `${baseClass}--${position}`,
    `${baseClass}--${theme}`,
    isExpanded ? `${baseClass}--expanded` : `${baseClass}--collapsed`,
    className
  ].filter(Boolean).join(' ');

  // 统计节点类型
  const nodeTypeStats = useMemo(() => {
    const stats = new Map<string, number>();
    nodes.forEach(node => {
      const type = node.type || 'unknown';
      stats.set(type, (stats.get(type) || 0) + 1);
    });
    return stats;
  }, [nodes]);

  // 统计关系类型
  const relationTypeStats = useMemo(() => {
    const stats = new Map<string, number>();
    relations.forEach(relation => {
      const type = relation.type || 'unknown';
      stats.set(type, (stats.get(type) || 0) + 1);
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

  // 构建过滤器分组
  const filterGroups = useMemo((): FilterGroup[] => {
    const groups: FilterGroup[] = [];

    // 节点类型过滤器
    if (showNodeTypes && nodeTypeStats.size > 0) {
      const options: FilterOption[] = Array.from(nodeTypeStats.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([type, count]) => ({
          value: type,
          label: type,
          count,
          enabled: !filters.nodeTypes || filters.nodeTypes.includes(type)
        }));

      groups.push({
        key: 'nodeTypes',
        label: '节点类型',
        options,
        expanded: expandedGroups.has('nodeTypes')
      });
    }

    // 关系类型过滤器
    if (showRelationTypes && relationTypeStats.size > 0) {
      const options: FilterOption[] = Array.from(relationTypeStats.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([type, count]) => ({
          value: type,
          label: type,
          count,
          enabled: !filters.relationTypes || filters.relationTypes.includes(type)
        }));

      groups.push({
        key: 'relationTypes',
        label: '关系类型',
        options,
        expanded: expandedGroups.has('relationTypes')
      });
    }

    // 数据源过滤器
    if (showDataSources && dataSourceStats.size > 0) {
      const options: FilterOption[] = Array.from(dataSourceStats.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([dataSource, count]) => ({
          value: dataSource,
          label: dataSource,
          count,
          enabled: !filters.dataSources || filters.dataSources.includes(dataSource)
        }));

      groups.push({
        key: 'dataSources',
        label: '数据源',
        options,
        expanded: expandedGroups.has('dataSources')
      });
    }

    return groups;
  }, [nodeTypeStats, relationTypeStats, dataSourceStats, filters, expandedGroups, showNodeTypes, showRelationTypes, showDataSources]);

  // 处理过滤器变化
  const handleFilterChange = (groupKey: string, value: string, enabled: boolean) => {
    const newFilters = { ...filters };

    switch (groupKey) {
      case 'nodeTypes':
        if (!newFilters.nodeTypes) {
          newFilters.nodeTypes = Array.from(nodeTypeStats.keys());
        }
        if (enabled) {
          if (!newFilters.nodeTypes.includes(value)) {
            newFilters.nodeTypes.push(value);
          }
        } else {
          newFilters.nodeTypes = newFilters.nodeTypes.filter(t => t !== value);
        }
        break;

      case 'relationTypes':
        if (!newFilters.relationTypes) {
          newFilters.relationTypes = Array.from(relationTypeStats.keys());
        }
        if (enabled) {
          if (!newFilters.relationTypes.includes(value)) {
            newFilters.relationTypes.push(value);
          }
        } else {
          newFilters.relationTypes = newFilters.relationTypes.filter(t => t !== value);
        }
        break;

      case 'dataSources':
        if (!newFilters.dataSources) {
          newFilters.dataSources = Array.from(dataSourceStats.keys());
        }
        if (enabled) {
          if (!newFilters.dataSources.includes(value)) {
            newFilters.dataSources.push(value);
          }
        } else {
          newFilters.dataSources = newFilters.dataSources.filter(d => d !== value);
        }
        break;
    }

    onFiltersChange(newFilters);
  };

  // 处理全选/取消全选
  const handleSelectAll = (groupKey: string, selectAll: boolean) => {
    const group = filterGroups.find(g => g.key === groupKey);
    if (!group) return;

    const newFilters = { ...filters };

    switch (groupKey) {
      case 'nodeTypes':
        newFilters.nodeTypes = selectAll ? Array.from(nodeTypeStats.keys()) : [];
        break;
      case 'relationTypes':
        newFilters.relationTypes = selectAll ? Array.from(relationTypeStats.keys()) : [];
        break;
      case 'dataSources':
        newFilters.dataSources = selectAll ? Array.from(dataSourceStats.keys()) : [];
        break;
    }

    onFiltersChange(newFilters);
  };

  // 处理孤立节点显示
  const handleIsolatedNodesChange = (show: boolean) => {
    onFiltersChange({
      ...filters,
      showIsolatedNodes: show
    });
  };

  // 切换分组展开状态
  const toggleGroupExpanded = (groupKey: string) => {
    const newExpandedGroups = new Set(expandedGroups);
    if (newExpandedGroups.has(groupKey)) {
      newExpandedGroups.delete(groupKey);
    } else {
      newExpandedGroups.add(groupKey);
    }
    setExpandedGroups(newExpandedGroups);
  };

  // 重置所有过滤器
  const handleResetFilters = () => {
    onFiltersChange({
      nodeTypes: undefined,
      relationTypes: undefined,
      dataSources: undefined,
      showIsolatedNodes: true
    });
  };

  // 计算活跃过滤器数量
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.nodeTypes && filters.nodeTypes.length < nodeTypeStats.size) count++;
    if (filters.relationTypes && filters.relationTypes.length < relationTypeStats.size) count++;
    if (filters.dataSources && filters.dataSources.length < dataSourceStats.size) count++;
    if (filters.showIsolatedNodes === false) count++;
    return count;
  }, [filters, nodeTypeStats.size, relationTypeStats.size, dataSourceStats.size]);

  return (
    <div className={classes} style={style}>
      {/* 头部 */}
      <div className={`${baseClass}__header`}>
        <div className={`${baseClass}__title`}>
          <span>过滤器</span>
          {activeFiltersCount > 0 && (
            <span className={`${baseClass}__active-count`}>
              {activeFiltersCount}
            </span>
          )}
        </div>
        
        <div className={`${baseClass}__actions`}>
          {activeFiltersCount > 0 && (
            <button
              className={`${baseClass}__reset-button`}
              onClick={handleResetFilters}
              title="重置过滤器"
            >
              重置
            </button>
          )}
          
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
      </div>

      {/* 内容 */}
      {isExpanded && (
        <div 
          className={`${baseClass}__content`}
          style={{ maxHeight }}
        >
          {/* 孤立节点选项 */}
          {showIsolatedNodes && (
            <div className={`${baseClass}__group`}>
              <div className={`${baseClass}__group-header`}>
                <span className={`${baseClass}__group-title`}>显示选项</span>
              </div>
              <div className={`${baseClass}__group-content`}>
                <label className={`${baseClass}__option`}>
                  <input
                    type="checkbox"
                    checked={filters.showIsolatedNodes !== false}
                    onChange={(e) => handleIsolatedNodesChange(e.target.checked)}
                  />
                  <span className={`${baseClass}__option-label`}>
                    显示孤立节点
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* 过滤器分组 */}
          {filterGroups.map(group => {
            const allSelected = group.options.every(option => option.enabled);
            const noneSelected = group.options.every(option => !option.enabled);
            const someSelected = !allSelected && !noneSelected;

            return (
              <div key={group.key} className={`${baseClass}__group`}>
                <div 
                  className={`${baseClass}__group-header`}
                  onClick={() => toggleGroupExpanded(group.key)}
                >
                  <button className={`${baseClass}__group-toggle`}>
                    <svg 
                      width="12" 
                      height="12" 
                      viewBox="0 0 12 12" 
                      fill="currentColor"
                      style={{ 
                        transform: group.expanded ? 'rotate(90deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease'
                      }}
                    >
                      <path d="M4.5 3L7.5 6L4.5 9"/>
                    </svg>
                  </button>
                  
                  <span className={`${baseClass}__group-title`}>
                    {group.label}
                  </span>
                  
                  <div className={`${baseClass}__group-actions`}>
                    <button
                      className={`${baseClass}__select-all-button`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectAll(group.key, !allSelected);
                      }}
                      title={allSelected ? "取消全选" : "全选"}
                    >
                      <input
                        type="checkbox"
                        checked={allSelected}
                        ref={(input) => {
                          if (input) {
                            input.indeterminate = someSelected;
                          }
                        }}
                        readOnly
                      />
                    </button>
                  </div>
                </div>

                {group.expanded && (
                  <div className={`${baseClass}__group-content`}>
                    {group.options.map(option => (
                      <label 
                        key={option.value} 
                        className={`${baseClass}__option`}
                      >
                        <input
                          type="checkbox"
                          checked={option.enabled}
                          onChange={(e) => handleFilterChange(group.key, option.value, e.target.checked)}
                        />
                        <span className={`${baseClass}__option-label`}>
                          {option.label}
                        </span>
                        <span className={`${baseClass}__option-count`}>
                          {option.count}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default GraphFilter;