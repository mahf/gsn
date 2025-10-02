import { useRef, useCallback, useMemo, useEffect } from 'react';
import { PerformanceConfig } from '../types';
import { GraphNode, GraphRelation } from '../types/core';

/**
 * 默认性能配置
 */
const defaultPerformanceConfig: PerformanceConfig = {
  enableVirtualization: true,
  maxVisibleNodes: 1000,
  maxVisibleRelations: 2000,
  renderThrottleMs: 16, // 60fps
  enableLevelOfDetail: true,
  lodThresholds: {
    hideLabels: 0.5,
    hideDetails: 0.3,
    hideNodes: 0.1
  },
  enableCulling: true,
  cullingMargin: 100,
  enableBatching: true,
  batchSize: 50
};

/**
 * 视口信息
 */
type Viewport = {
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
};

/**
 * 渲染统计信息
 */
type RenderStats = {
  totalNodes: number;
  visibleNodes: number;
  totalRelations: number;
  visibleRelations: number;
  renderTime: number;
  fps: number;
  memoryUsage?: number;
};

/**
 * 图谱性能优化Hook
 */
export function useGraphPerformance(
  nodes: GraphNode[],
  relations: GraphRelation[],
  viewport: Viewport,
  config: Partial<PerformanceConfig> = {}
) {
  const performanceConfig = useMemo(() => ({
    ...defaultPerformanceConfig,
    ...config
  }), [config]);
  
  const renderStatsRef = useRef<RenderStats>({
    totalNodes: 0,
    visibleNodes: 0,
    totalRelations: 0,
    visibleRelations: 0,
    renderTime: 0,
    fps: 0
  });
  
  const frameTimesRef = useRef<number[]>([]);
  const lastRenderTimeRef = useRef<number>(0);
  const renderThrottleRef = useRef<number>();
  
  // 计算视口边界
  const viewportBounds = useMemo(() => {
    const margin = performanceConfig.cullingMargin;
    return {
      left: viewport.x - margin,
      top: viewport.y - margin,
      right: viewport.x + viewport.width + margin,
      bottom: viewport.y + viewport.height + margin
    };
  }, [viewport, performanceConfig.cullingMargin]);
  
  // 检查元素是否在视口内
  const isInViewport = useCallback((x: number, y: number, width = 0, height = 0) => {
    if (!performanceConfig.enableCulling) return true;
    
    return (
      x + width >= viewportBounds.left &&
      x - width <= viewportBounds.right &&
      y + height >= viewportBounds.top &&
      y - height <= viewportBounds.bottom
    );
  }, [viewportBounds, performanceConfig.enableCulling]);
  
  // 计算LOD级别
  const getLODLevel = useCallback((scale: number) => {
    if (!performanceConfig.enableLevelOfDetail) return 'full';
    
    const { lodThresholds } = performanceConfig;
    
    if (scale < lodThresholds.hideNodes) return 'minimal';
    if (scale < lodThresholds.hideDetails) return 'simple';
    if (scale < lodThresholds.hideLabels) return 'medium';
    
    return 'full';
  }, [performanceConfig]);
  
  // 过滤可见节点
  const visibleNodes = useMemo(() => {
    const startTime = performance.now();
    
    let filtered = nodes;
    
    // 视口裁剪
    if (performanceConfig.enableCulling) {
      filtered = filtered.filter(node => {
        const { x = 0, y = 0, width = 60, height = 40 } = node.layout || {};
        return isInViewport(x, y, width / 2, height / 2);
      });
    }
    
    // 虚拟化限制
    if (performanceConfig.enableVirtualization && filtered.length > performanceConfig.maxVisibleNodes) {
      // 按重要性排序，保留最重要的节点
      filtered = filtered
        .sort((a, b) => (b.importance || 0) - (a.importance || 0))
        .slice(0, performanceConfig.maxVisibleNodes);
    }
    
    const endTime = performance.now();
    renderStatsRef.current.totalNodes = nodes.length;
    renderStatsRef.current.visibleNodes = filtered.length;
    
    return filtered;
  }, [nodes, performanceConfig, isInViewport]);
  
  // 过滤可见关系
  const visibleRelations = useMemo(() => {
    const startTime = performance.now();
    
    const visibleNodeIds = new Set(visibleNodes.map(node => node.id));
    
    let filtered = relations.filter(relation => 
      visibleNodeIds.has(relation.sourceId) && visibleNodeIds.has(relation.targetId)
    );
    
    // 虚拟化限制
    if (performanceConfig.enableVirtualization && filtered.length > performanceConfig.maxVisibleRelations) {
      // 按权重排序，保留最重要的关系
      filtered = filtered
        .sort((a, b) => (b.weight || 0) - (a.weight || 0))
        .slice(0, performanceConfig.maxVisibleRelations);
    }
    
    const endTime = performance.now();
    renderStatsRef.current.totalRelations = relations.length;
    renderStatsRef.current.visibleRelations = filtered.length;
    
    return filtered;
  }, [relations, visibleNodes, performanceConfig]);
  
  // 批量渲染
  const createRenderBatches = useCallback(<T>(items: T[], batchSize: number = performanceConfig.batchSize) => {
    if (!performanceConfig.enableBatching) {
      return [items];
    }
    
    const batches: T[][] = [];
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }
    
    return batches;
  }, [performanceConfig]);
  
  // 节点渲染批次
  const nodeRenderBatches = useMemo(() => {
    return createRenderBatches(visibleNodes);
  }, [visibleNodes, createRenderBatches]);
  
  // 关系渲染批次
  const relationRenderBatches = useMemo(() => {
    return createRenderBatches(visibleRelations);
  }, [visibleRelations, createRenderBatches]);
  
  // 渲染节流
  const throttledRender = useCallback((renderFn: () => void) => {
    if (renderThrottleRef.current) {
      clearTimeout(renderThrottleRef.current);
    }
    
    renderThrottleRef.current = window.setTimeout(() => {
      const startTime = performance.now();
      renderFn();
      const endTime = performance.now();
      
      // 更新渲染统计
      renderStatsRef.current.renderTime = endTime - startTime;
      
      // 计算FPS
      const now = performance.now();
      frameTimesRef.current.push(now);
      
      // 保留最近1秒的帧时间
      const oneSecondAgo = now - 1000;
      frameTimesRef.current = frameTimesRef.current.filter(time => time > oneSecondAgo);
      
      renderStatsRef.current.fps = frameTimesRef.current.length;
      
      lastRenderTimeRef.current = now;
    }, performanceConfig.renderThrottleMs);
  }, [performanceConfig.renderThrottleMs]);
  
  // 内存使用监控
  const getMemoryUsage = useCallback(() => {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        limit: memory.jsHeapSizeLimit
      };
    }
    return null;
  }, []);
  
  // 性能监控
  const performanceMonitor = useMemo(() => {
    return {
      startMeasure: (name: string) => {
        performance.mark(`${name}-start`);
      },
      
      endMeasure: (name: string) => {
        performance.mark(`${name}-end`);
        performance.measure(name, `${name}-start`, `${name}-end`);
        
        const measure = performance.getEntriesByName(name, 'measure')[0];
        return measure ? measure.duration : 0;
      },
      
      clearMeasures: () => {
        performance.clearMarks();
        performance.clearMeasures();
      }
    };
  }, []);
  
  // 优化建议
  const getOptimizationSuggestions = useCallback(() => {
    const suggestions: string[] = [];
    const stats = renderStatsRef.current;
    
    if (stats.fps < 30) {
      suggestions.push('帧率较低，建议启用虚拟化或减少可见元素数量');
    }
    
    if (stats.renderTime > 16) {
      suggestions.push('渲染时间过长，建议启用批量渲染或LOD');
    }
    
    if (stats.visibleNodes > 500) {
      suggestions.push('可见节点过多，建议启用视口裁剪');
    }
    
    if (stats.visibleRelations > 1000) {
      suggestions.push('可见关系过多，建议启用关系过滤');
    }
    
    const memory = getMemoryUsage();
    if (memory && memory.used > memory.limit * 0.8) {
      suggestions.push('内存使用率过高，建议清理不必要的数据');
    }
    
    return suggestions;
  }, [getMemoryUsage]);
  
  // 自动优化
  const autoOptimize = useCallback(() => {
    const stats = renderStatsRef.current;
    const newConfig = { ...performanceConfig };
    
    // 根据性能自动调整配置
    if (stats.fps < 30) {
      newConfig.enableVirtualization = true;
      newConfig.maxVisibleNodes = Math.max(100, newConfig.maxVisibleNodes * 0.8);
      newConfig.enableLevelOfDetail = true;
    }
    
    if (stats.renderTime > 16) {
      newConfig.enableBatching = true;
      newConfig.batchSize = Math.max(10, newConfig.batchSize * 0.8);
    }
    
    return newConfig;
  }, [performanceConfig]);
  
  // 清理定时器
  useEffect(() => {
    return () => {
      if (renderThrottleRef.current) {
        clearTimeout(renderThrottleRef.current);
      }
    };
  }, []);
  
  return {
    config: performanceConfig,
    visibleNodes,
    visibleRelations,
    nodeRenderBatches,
    relationRenderBatches,
    viewportBounds,
    lodLevel: getLODLevel(viewport.scale),
    renderStats: renderStatsRef.current,
    
    // 工具函数
    isInViewport,
    getLODLevel,
    createRenderBatches,
    throttledRender,
    getMemoryUsage,
    performanceMonitor,
    getOptimizationSuggestions,
    autoOptimize
  };
}

/**
 * 性能监控Hook
 */
export function usePerformanceMonitor() {
  const metricsRef = useRef<Map<string, number[]>>(new Map());
  
  const recordMetric = useCallback((name: string, value: number) => {
    const metrics = metricsRef.current.get(name) || [];
    metrics.push(value);
    
    // 保留最近100个数据点
    if (metrics.length > 100) {
      metrics.shift();
    }
    
    metricsRef.current.set(name, metrics);
  }, []);
  
  const getMetricStats = useCallback((name: string) => {
    const metrics = metricsRef.current.get(name) || [];
    
    if (metrics.length === 0) {
      return { avg: 0, min: 0, max: 0, latest: 0 };
    }
    
    const sum = metrics.reduce((a, b) => a + b, 0);
    const avg = sum / metrics.length;
    const min = Math.min(...metrics);
    const max = Math.max(...metrics);
    const latest = metrics[metrics.length - 1];
    
    return { avg, min, max, latest };
  }, []);
  
  const getAllMetrics = useCallback(() => {
    const result: Record<string, ReturnType<typeof getMetricStats>> = {};
    
    for (const [name] of metricsRef.current) {
      result[name] = getMetricStats(name);
    }
    
    return result;
  }, [getMetricStats]);
  
  const clearMetrics = useCallback(() => {
    metricsRef.current.clear();
  }, []);
  
  return {
    recordMetric,
    getMetricStats,
    getAllMetrics,
    clearMetrics
  };
}