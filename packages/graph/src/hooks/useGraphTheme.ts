import { useMemo } from 'react';
import { DataSourceId } from '../types/core';
import { GraphTheme } from '../types';

/**
 * 默认浅色主题
 */
const lightTheme: GraphTheme = {
  colors: {
    background: '#FFFFFF',
    foreground: '#000000',
    primary: '#2196F3',
    secondary: '#FFC107',
    accent: '#FF5722',
    muted: '#9E9E9E',
    border: '#E0E0E0',
    
    node: {
      background: '#FFFFFF',
      border: '#E0E0E0',
      text: '#212121',
      selected: '#FF6B6B',
      hovered: '#5BA0F2'
    },
    
    relation: {
      stroke: '#666666',
      text: '#424242',
      selected: '#FF6B6B',
      hovered: '#4A90E2'
    },
    
    group: {
      background: '#F5F5F5',
      border: '#BDBDBD',
      header: '#E3F2FD',
      text: '#1976D2'
    }
  },
  
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontSize: {
      xs: '10px',
      sm: '12px',
      md: '14px',
      lg: '16px',
      xl: '18px'
    },
    fontWeight: {
      normal: 400,
      medium: 500,
      bold: 700
    }
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32
  },
  
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12
  },
  
  shadows: {
    sm: '0 1px 3px rgba(0, 0, 0, 0.12)',
    md: '0 4px 6px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 25px rgba(0, 0, 0, 0.15)'
  }
};

/**
 * 默认深色主题
 */
const darkTheme: GraphTheme = {
  ...lightTheme,
  colors: {
    background: '#121212',
    foreground: '#FFFFFF',
    primary: '#64B5F6',
    secondary: '#FFD54F',
    accent: '#FF7043',
    muted: '#757575',
    border: '#424242',
    
    node: {
      background: '#1E1E1E',
      border: '#424242',
      text: '#FFFFFF',
      selected: '#FF6B6B',
      hovered: '#64B5F6'
    },
    
    relation: {
      stroke: '#BDBDBD',
      text: '#E0E0E0',
      selected: '#FF6B6B',
      hovered: '#64B5F6'
    },
    
    group: {
      background: '#1E1E1E',
      border: '#424242',
      header: '#263238',
      text: '#64B5F6'
    }
  }
};

/**
 * 默认颜色调色板
 */
const defaultColorPalette = [
  '#2196F3', // Blue
  '#4CAF50', // Green
  '#FF9800', // Orange
  '#9C27B0', // Purple
  '#F44336', // Red
  '#00BCD4', // Cyan
  '#FFEB3B', // Yellow
  '#795548', // Brown
  '#607D8B', // Blue Grey
  '#E91E63', // Pink
  '#3F51B5', // Indigo
  '#009688', // Teal
  '#8BC34A', // Light Green
  '#FFC107', // Amber
  '#FF5722', // Deep Orange
  '#673AB7'  // Deep Purple
];

/**
 * 图谱主题Hook
 */
export function useGraphTheme(
  theme: 'light' | 'dark' | 'auto' = 'light',
  customColorScheme?: Record<DataSourceId, string>
) {
  // 获取系统主题偏好
  const systemTheme = useMemo(() => {
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }, []);
  
  // 确定实际主题
  const actualTheme = theme === 'auto' ? systemTheme : theme;
  
  // 获取主题配置
  const themeConfig = useMemo(() => {
    return actualTheme === 'dark' ? darkTheme : lightTheme;
  }, [actualTheme]);
  
  // 生成数据源颜色方案
  const colorScheme = useMemo(() => {
    if (customColorScheme) {
      return customColorScheme;
    }
    
    // 使用默认调色板生成颜色方案
    const scheme: Record<string, string> = {};
    let colorIndex = 0;
    
    return new Proxy(scheme, {
      get(target, prop: string) {
        if (!(prop in target)) {
          target[prop] = defaultColorPalette[colorIndex % defaultColorPalette.length];
          colorIndex++;
        }
        return target[prop];
      }
    });
  }, [customColorScheme]);
  
  // 获取节点颜色
  const getNodeColor = useMemo(() => {
    return (dataSourceId: DataSourceId, nodeType?: string) => {
      // 优先使用数据源颜色
      const baseColor = colorScheme[dataSourceId] || themeConfig.colors.primary;
      
      // 根据节点类型调整颜色
      if (nodeType) {
        const typeColors: Record<string, string> = {
          'user-story': '#2196F3',
          'requirement': '#4CAF50',
          'design': '#FF9800',
          'test-case': '#9C27B0',
          'bug': '#F44336',
          'feature': '#00BCD4'
        };
        
        return typeColors[nodeType] || baseColor;
      }
      
      return baseColor;
    };
  }, [colorScheme, themeConfig.colors.primary]);
  
  // 获取关系颜色
  const getRelationColor = useMemo(() => {
    return (relationType?: string, weight?: number) => {
      const baseColor = themeConfig.colors.relation.stroke;
      
      // 根据关系类型调整颜色
      if (relationType) {
        const typeColors: Record<string, string> = {
          'depends-on': '#FF5722',
          'implements': '#4CAF50',
          'tests': '#9C27B0',
          'blocks': '#F44336',
          'relates-to': '#2196F3'
        };
        
        const color = typeColors[relationType] || baseColor;
        
        // 根据权重调整透明度
        if (weight !== undefined) {
          const alpha = Math.max(0.3, Math.min(1, weight));
          return `${color}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;
        }
        
        return color;
      }
      
      return baseColor;
    };
  }, [themeConfig.colors.relation.stroke]);
  
  // 获取分组颜色
  const getGroupColor = useMemo(() => {
    return (dataSourceId: DataSourceId) => {
      const baseColor = colorScheme[dataSourceId] || themeConfig.colors.primary;
      
      // 生成浅色背景
      const rgb = hexToRgb(baseColor);
      if (rgb) {
        const alpha = actualTheme === 'dark' ? 0.2 : 0.1;
        return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
      }
      
      return themeConfig.colors.group.background;
    };
  }, [colorScheme, themeConfig.colors.primary, themeConfig.colors.group.background, actualTheme]);
  
  // 颜色工具函数
  const colorUtils = useMemo(() => {
    return {
      hexToRgb,
      rgbToHex,
      lighten: (color: string, amount: number) => lightenColor(color, amount),
      darken: (color: string, amount: number) => lightenColor(color, -amount),
      withAlpha: (color: string, alpha: number) => {
        const rgb = hexToRgb(color);
        if (rgb) {
          return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
        }
        return color;
      }
    };
  }, []);
  
  return {
    theme: actualTheme,
    themeConfig,
    colorScheme,
    getNodeColor,
    getRelationColor,
    getGroupColor,
    colorUtils
  };
}

/**
 * 十六进制颜色转RGB
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

/**
 * RGB转十六进制颜色
 */
function rgbToHex(r: number, g: number, b: number): string {
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/**
 * 调整颜色亮度
 */
function lightenColor(color: string, amount: number): string {
  const rgb = hexToRgb(color);
  if (!rgb) return color;
  
  const { r, g, b } = rgb;
  const newR = Math.max(0, Math.min(255, r + amount * 255));
  const newG = Math.max(0, Math.min(255, g + amount * 255));
  const newB = Math.max(0, Math.min(255, b + amount * 255));
  
  return rgbToHex(Math.round(newR), Math.round(newG), Math.round(newB));
}