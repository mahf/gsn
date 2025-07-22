import React, { useEffect, useRef, useState } from 'react';
import { GraphContextMenuProps, ContextMenuItem } from '../../types';

/**
 * 菜单位置
 */
type MenuPosition = {
  x: number;
  y: number;
};

/**
 * 图谱上下文菜单组件
 */
export const GraphContextMenu: React.FC<GraphContextMenuProps> = ({
  x,
  y,
  items,
  visible = true,
  theme = 'light',
  className,
  style,
  onClose,
  onItemClick
}) => {
  const [position, setPosition] = useState<MenuPosition>({ x, y });
  const menuRef = useRef<HTMLDivElement>(null);
  
  const baseClass = 'graph-context-menu';
  const classes = [
    baseClass,
    `${baseClass}--${theme}`,
    visible ? `${baseClass}--visible` : `${baseClass}--hidden`,
    className
  ].filter(Boolean).join(' ');

  // 计算菜单位置，确保不超出视口
  const calculatePosition = (mouseX: number, mouseY: number): MenuPosition => {
    if (!menuRef.current) {
      return { x: mouseX, y: mouseY };
    }

    const menu = menuRef.current;
    const rect = menu.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    let newX = mouseX;
    let newY = mouseY;

    // 确保菜单不超出右边界
    if (mouseX + rect.width > viewportWidth) {
      newX = viewportWidth - rect.width - 8;
    }

    // 确保菜单不超出下边界
    if (mouseY + rect.height > viewportHeight) {
      newY = viewportHeight - rect.height - 8;
    }

    // 确保菜单不超出左边界和上边界
    newX = Math.max(8, newX);
    newY = Math.max(8, newY);

    return { x: newX, y: newY };
  };

  // 处理菜单项点击
  const handleItemClick = (item: ContextMenuItem, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    
    if (item.disabled) {
      return;
    }

    // 执行菜单项的点击处理
    item.onClick?.(event);
    onItemClick?.(item, event);
    
    // 关闭菜单
    onClose?.();
  };

  // 处理键盘事件
  const handleKeyDown = (event: KeyboardEvent) => {
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        onClose?.();
        break;
      case 'ArrowDown':
      case 'ArrowUp':
        // TODO: 实现键盘导航
        event.preventDefault();
        break;
      case 'Enter':
        // TODO: 实现键盘选择
        event.preventDefault();
        break;
    }
  };

  // 处理点击外部区域
  const handleClickOutside = (event: MouseEvent) => {
    if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
      onClose?.();
    }
  };

  // 监听位置变化
  useEffect(() => {
    if (visible) {
      // 在下一帧计算位置，确保DOM已更新
      requestAnimationFrame(() => {
        const newPosition = calculatePosition(x, y);
        setPosition(newPosition);
      });
    }
  }, [x, y, visible]);

  // 监听事件
  useEffect(() => {
    if (visible) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('contextmenu', handleClickOutside);
      
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('contextmenu', handleClickOutside);
      };
    }
  }, [visible]);

  // 监听窗口大小变化
  useEffect(() => {
    const handleResize = () => {
      if (visible) {
        const newPosition = calculatePosition(x, y);
        setPosition(newPosition);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [x, y, visible]);

  if (!visible || !items || items.length === 0) {
    return null;
  }

  // 渲染菜单项
  const renderMenuItem = (item: ContextMenuItem, index: number) => {
    if (item.type === 'separator') {
      return (
        <div 
          key={`separator-${index}`} 
          className={`${baseClass}__separator`} 
        />
      );
    }

    const itemClasses = [
      `${baseClass}__item`,
      item.disabled ? `${baseClass}__item--disabled` : '',
      item.danger ? `${baseClass}__item--danger` : '',
      item.active ? `${baseClass}__item--active` : ''
    ].filter(Boolean).join(' ');

    return (
      <div
        key={item.key || `item-${index}`}
        className={itemClasses}
        onClick={(event) => handleItemClick(item, event)}
        title={item.tooltip}
      >
        {/* 图标 */}
        {item.icon && (
          <div className={`${baseClass}__item-icon`}>
            {typeof item.icon === 'string' ? (
              <span>{item.icon}</span>
            ) : (
              item.icon
            )}
          </div>
        )}
        
        {/* 标签 */}
        <div className={`${baseClass}__item-label`}>
          {item.label}
        </div>
        
        {/* 快捷键 */}
        {item.shortcut && (
          <div className={`${baseClass}__item-shortcut`}>
            {item.shortcut}
          </div>
        )}
        
        {/* 子菜单箭头 */}
        {item.children && item.children.length > 0 && (
          <div className={`${baseClass}__item-arrow`}>
            <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor">
              <path d="M2 1L6 4L2 7" stroke="currentColor" strokeWidth="1" fill="none" />
            </svg>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      ref={menuRef}
      className={classes}
      style={{
        position: 'fixed',
        left: position.x,
        top: position.y,
        zIndex: 10000,
        ...style
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className={`${baseClass}__content`}>
        {items.map((item, index) => renderMenuItem(item, index))}
      </div>
    </div>
  );
};

/**
 * 上下文菜单Hook
 */
export const useContextMenu = () => {
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    items: ContextMenuItem[];
    visible: boolean;
  } | null>(null);

  const showContextMenu = (x: number, y: number, items: ContextMenuItem[]) => {
    setContextMenu({ x, y, items, visible: true });
  };

  const hideContextMenu = () => {
    setContextMenu(prev => prev ? { ...prev, visible: false } : null);
  };

  const updatePosition = (x: number, y: number) => {
    setContextMenu(prev => prev ? { ...prev, x, y } : null);
  };

  return {
    contextMenu,
    showContextMenu,
    hideContextMenu,
    updatePosition
  };
};

/**
 * 创建标准菜单项的工具函数
 */
export const createMenuItem = (
  label: string,
  onClick: (event: React.MouseEvent) => void,
  options: Partial<ContextMenuItem> = {}
): ContextMenuItem => {
  return {
    label,
    onClick,
    ...options
  };
};

export const createSeparator = (): ContextMenuItem => {
  return {
    type: 'separator',
    label: ''
  };
};

export default GraphContextMenu;