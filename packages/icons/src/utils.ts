import type { IconType, IconName } from './types';

/**
 * 解析图标名称
 * @param name 图标名称，格式为 "type:name"
 * @returns 解析后的类型和名称
 */
export function parseIconName(name: string): { type: IconType; iconName: string } | null {
  const parts = name.split(':');
  if (parts.length !== 2) {
    return null;
  }
  
  const [type, iconName] = parts;
  if (!isValidIconType(type)) {
    return null;
  }
  
  return { type: type as IconType, iconName };
}

/**
 * 检查是否为有效的图标类型
 * @param type 图标类型
 * @returns 是否有效
 */
export function isValidIconType(type: string): type is IconType {
  return ['lucide', 'custom', 'app', 'social'].includes(type);
}

/**
 * 生成图标符号ID
 * @param type 图标类型
 * @param name 图标名称
 * @returns 符号ID
 */
export function generateSymbolId(type: IconType, name: string): string {
  return `#icon-${type}-${name}`;
}

/**
 * 检查图标是否存在
 * @param name 图标名称
 * @returns 是否存在
 */
export function isIconExists(name: string): boolean {
  const parsed = parseIconName(name);
  if (!parsed) {
    return false;
  }
  
  const symbolId = generateSymbolId(parsed.type, parsed.iconName);
  const element = document.querySelector(symbolId);
  return !!element;
}

/**
 * 获取所有可用的图标名称
 * @returns 图标名称数组
 */
export function getAvailableIcons(): string[] {
  const svgElement = document.querySelector('#__svg__icons__dom__');
  if (!svgElement) {
    return [];
  }
  
  const symbols = svgElement.querySelectorAll('symbol');
  return Array.from(symbols).map(symbol => {
    const id = symbol.id;
    // 从 "icon-type-name" 格式转换为 "type:name" 格式
    const match = id.match(/^icon-(.+?)-(.+)$/);
    if (match) {
      return `${match[1]}:${match[2]}`;
    }
    return id;
  });
}

/**
 * 预加载图标
 * @param names 图标名称数组
 */
export function preloadIcons(names: string[]): void {
  // 这里可以实现图标预加载逻辑
  // 例如确保 SVG sprite 已经加载
  names.forEach(name => {
    const parsed = parseIconName(name);
    if (parsed) {
      const symbolId = generateSymbolId(parsed.type, parsed.iconName);
      // 可以在这里添加预加载逻辑
    }
  });
}

/**
 * 图标缓存管理
 */
export class IconCache {
  private static cache = new Map<string, boolean>();
  
  static has(name: string): boolean {
    return this.cache.has(name);
  }
  
  static set(name: string, exists: boolean): void {
    this.cache.set(name, exists);
  }
  
  static get(name: string): boolean | undefined {
    return this.cache.get(name);
  }
  
  static clear(): void {
    this.cache.clear();
  }
}