import React, { useEffect, useRef, useState } from 'react';
import { GraphTooltipProps } from '../../types';

/**
 * 工具提示位置
 */
type TooltipPosition = {
  x: number;
  y: number;
  placement: 'top' | 'bottom' | 'left' | 'right';
};

/**
 * 图谱工具提示组件
 */
export const GraphTooltip: React.FC<GraphTooltipProps> = ({
  x,
  y,
  content,
  visible = true,
  delay = 300,
  offset = 8,
  maxWidth = 300,
  theme = 'light',
  className,
  style,
  onVisibilityChange
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState<TooltipPosition>({ x, y, placement: 'top' });
  const tooltipRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const baseClass = 'graph-tooltip';
  const classes = [
    baseClass,
    `${baseClass}--${theme}`,
    `${baseClass}--${position.placement}`,
    isVisible ? `${baseClass}--visible` : `${baseClass}--hidden`,
    className
  ].filter(Boolean).join(' ');

  // 计算最佳位置
  const calculatePosition = (mouseX: number, mouseY: number): TooltipPosition => {
    if (!tooltipRef.current) {
      return { x: mouseX, y: mouseY, placement: 'top' };
    }

    const tooltip = tooltipRef.current;
    const rect = tooltip.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    let newX = mouseX;
    let newY = mouseY;
    let placement: 'top' | 'bottom' | 'left' | 'right' = 'top';

    // 优先尝试在上方显示
    if (mouseY - rect.height - offset >= 0) {
      placement = 'top';
      newY = mouseY - rect.height - offset;
    }
    // 如果上方空间不够，尝试下方
    else if (mouseY + rect.height + offset <= viewportHeight) {
      placement = 'bottom';
      newY = mouseY + offset;
    }
    // 如果上下都不够，尝试左侧
    else if (mouseX - rect.width - offset >= 0) {
      placement = 'left';
      newX = mouseX - rect.width - offset;
      newY = mouseY - rect.height / 2;
    }
    // 最后尝试右侧
    else {
      placement = 'right';
      newX = mouseX + offset;
      newY = mouseY - rect.height / 2;
    }

    // 确保不超出视口边界
    newX = Math.max(8, Math.min(newX, viewportWidth - rect.width - 8));
    newY = Math.max(8, Math.min(newY, viewportHeight - rect.height - 8));

    return { x: newX, y: newY, placement };
  };

  // 显示工具提示
  const showTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
      onVisibilityChange?.(true);
      
      // 计算位置（需要在下一帧执行，确保DOM已更新）
      requestAnimationFrame(() => {
        const newPosition = calculatePosition(x, y);
        setPosition(newPosition);
      });
    }, delay);
  };

  // 隐藏工具提示
  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    setIsVisible(false);
    onVisibilityChange?.(false);
  };

  // 监听visible属性变化
  useEffect(() => {
    if (visible) {
      showTooltip();
    } else {
      hideTooltip();
    }
    
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [visible, x, y, content]);

  // 监听鼠标位置变化
  useEffect(() => {
    if (isVisible) {
      const newPosition = calculatePosition(x, y);
      setPosition(newPosition);
    }
  }, [x, y, isVisible]);

  // 监听窗口大小变化
  useEffect(() => {
    const handleResize = () => {
      if (isVisible) {
        const newPosition = calculatePosition(x, y);
        setPosition(newPosition);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [x, y, isVisible]);

  // 监听滚动事件
  useEffect(() => {
    const handleScroll = () => {
      if (isVisible) {
        hideTooltip();
      }
    };

    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, [isVisible]);

  if (!content) {
    return null;
  }

  return (
    <div
      ref={tooltipRef}
      className={classes}
      style={{
        position: 'fixed',
        left: position.x,
        top: position.y,
        maxWidth,
        zIndex: 9999,
        pointerEvents: 'none',
        ...style
      }}
    >
      {/* 箭头 */}
      <div className={`${baseClass}__arrow`} />
      
      {/* 内容 */}
      <div className={`${baseClass}__content`}>
        {typeof content === 'string' ? (
          <div className={`${baseClass}__text`}>{content}</div>
        ) : (
          content
        )}
      </div>
    </div>
  );
};

/**
 * 工具提示Hook
 */
export const useTooltip = () => {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    content: React.ReactNode;
    visible: boolean;
  } | null>(null);

  const showTooltip = (x: number, y: number, content: React.ReactNode) => {
    setTooltip({ x, y, content, visible: true });
  };

  const hideTooltip = () => {
    setTooltip(prev => prev ? { ...prev, visible: false } : null);
  };

  const updatePosition = (x: number, y: number) => {
    setTooltip(prev => prev ? { ...prev, x, y } : null);
  };

  return {
    tooltip,
    showTooltip,
    hideTooltip,
    updatePosition
  };
};

export default GraphTooltip;