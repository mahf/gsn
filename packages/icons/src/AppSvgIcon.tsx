import React from 'react';
import { clsx } from 'clsx';

export interface AppSvgIconProps {
  /** 图标名称，格式为 "类型:名称"，如 "lucide:home" 或 "custom:logo" */
  name: string;
  /** 图标大小 */
  size?: number | string;
  /** 自定义类名 */
  className?: string;
  /** 图标颜色 */
  color?: string;
  /** 点击事件 */
  onClick?: () => void;
  /** 其他 SVG 属性 */
  [key: string]: any;
}

/**
 * 统一图标组件
 * 支持 lucide 图标和自定义 SVG 图标
 * 使用方式：<AppSvgIcon name="lucide:home" /> 或 <AppSvgIcon name="custom:logo" />
 */
export const AppSvgIcon: React.FC<AppSvgIconProps> = ({
  name,
  size = 16,
  className,
  color,
  onClick,
  ...props
}) => {
  const [type, iconName] = name.split(':');
  
  if (!type || !iconName) {
    console.warn(`Invalid icon name format: ${name}. Expected format: "type:name"`);
    return null;
  }

  const symbolId = `#icon-${type}-${iconName}`;
  
  const svgStyle: React.CSSProperties = {
    width: typeof size === 'number' ? `${size}px` : size,
    height: typeof size === 'number' ? `${size}px` : size,
    color: color,
    cursor: onClick ? 'pointer' : undefined,
    ...props.style
  };

  return (
    <svg
      className={clsx('gsn-icon', className)}
      style={svgStyle}
      onClick={onClick}
      aria-hidden="true"
      {...props}
    >
      <use href={symbolId} />
    </svg>
  );
};

export default AppSvgIcon;