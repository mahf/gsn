/**
 * @gsnjs/icons - 统一图标系统
 * 
 * 提供统一的图标组件和工具函数，支持：
 * - Lucide 图标
 * - 自定义 SVG 图标
 * - App 图标
 * - Social 图标
 * 
 * 使用方式：
 * ```tsx
 * import { AppSvgIcon } from '@gsnjs/icons';
 * 
 * <AppSvgIcon name="lucide:home" size={24} />
 * <AppSvgIcon name="custom:logo" className="text-blue-500" />
 * <AppSvgIcon name="app:add" onClick={() => console.log('clicked')} />
 * ```
 */

// 导出主要组件
export { AppSvgIcon } from './AppSvgIcon';
export type { AppSvgIconProps } from './AppSvgIcon';

// 导出类型定义
export type {
  IconType,
  IconName,
  LucideIconName,
  CustomIconName,
  AppIconName,
  SocialIconName,
  IconConfig
} from './types';

// 导出工具函数
export {
  parseIconName,
  isValidIconType,
  generateSymbolId,
  isIconExists,
  getAvailableIcons,
  preloadIcons,
  IconCache
} from './utils';

// 导出初始化函数
export {
  initIcons,
  cleanupIcons,
  isIconsInitialized
} from './init';

// 默认导出主组件
export { AppSvgIcon as default } from './AppSvgIcon';