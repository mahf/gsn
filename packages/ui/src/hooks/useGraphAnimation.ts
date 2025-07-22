import { useRef, useCallback, useMemo } from 'react';
import { AnimationConfig } from '../types';

/**
 * 默认动画配置
 */
const defaultAnimationConfig: AnimationConfig = {
  enabled: true,
  duration: {
    short: 200,
    medium: 400,
    long: 800
  },
  easing: {
    ease: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
    easeIn: 'cubic-bezier(0.42, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.58, 1)',
    easeInOut: 'cubic-bezier(0.42, 0, 0.58, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
  },
  spring: {
    tension: 300,
    friction: 30,
    mass: 1
  }
};

/**
 * 动画状态类型
 */
type AnimationState = {
  isAnimating: boolean;
  progress: number;
  startTime: number;
  duration: number;
};

/**
 * 图谱动画Hook
 */
export function useGraphAnimation(config: Partial<AnimationConfig> = {}) {
  const animationConfig = useMemo(() => ({
    ...defaultAnimationConfig,
    ...config
  }), [config]);
  
  const animationStateRef = useRef<Map<string, AnimationState>>(new Map());
  const rafRef = useRef<number>();
  
  // 创建动画
  const createAnimation = useCallback((
    id: string,
    duration: number,
    onUpdate: (progress: number) => void,
    onComplete?: () => void,
    easing: string = animationConfig.easing.ease
  ) => {
    if (!animationConfig.enabled) {
      onUpdate(1);
      onComplete?.();
      return () => {};
    }
    
    const startTime = performance.now();
    const state: AnimationState = {
      isAnimating: true,
      progress: 0,
      startTime,
      duration
    };
    
    animationStateRef.current.set(id, state);
    
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const rawProgress = Math.min(elapsed / duration, 1);
      
      // 应用缓动函数
      const progress = applyEasing(rawProgress, easing);
      
      state.progress = progress;
      onUpdate(progress);
      
      if (rawProgress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        state.isAnimating = false;
        animationStateRef.current.delete(id);
        onComplete?.();
      }
    };
    
    rafRef.current = requestAnimationFrame(animate);
    
    // 返回取消函数
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      animationStateRef.current.delete(id);
    };
  }, [animationConfig]);
  
  // 节点进入动画
  const animateNodeEnter = useCallback((
    nodeId: string,
    element: SVGElement,
    onComplete?: () => void
  ) => {
    if (!animationConfig.enabled) {
      onComplete?.();
      return () => {};
    }
    
    // 初始状态
    element.style.opacity = '0';
    element.style.transform = 'scale(0.5)';
    
    return createAnimation(
      `node-enter-${nodeId}`,
      animationConfig.duration.medium,
      (progress) => {
        const opacity = progress;
        const scale = 0.5 + (0.5 * progress);
        
        element.style.opacity = opacity.toString();
        element.style.transform = `scale(${scale})`;
      },
      onComplete,
      animationConfig.easing.bounce
    );
  }, [animationConfig, createAnimation]);
  
  // 节点退出动画
  const animateNodeExit = useCallback((
    nodeId: string,
    element: SVGElement,
    onComplete?: () => void
  ) => {
    if (!animationConfig.enabled) {
      onComplete?.();
      return () => {};
    }
    
    return createAnimation(
      `node-exit-${nodeId}`,
      animationConfig.duration.short,
      (progress) => {
        const opacity = 1 - progress;
        const scale = 1 - (0.5 * progress);
        
        element.style.opacity = opacity.toString();
        element.style.transform = `scale(${scale})`;
      },
      onComplete,
      animationConfig.easing.easeIn
    );
  }, [animationConfig, createAnimation]);
  
  // 节点位置动画
  const animateNodePosition = useCallback((
    nodeId: string,
    element: SVGElement,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    onComplete?: () => void
  ) => {
    if (!animationConfig.enabled) {
      element.style.transform = `translate(${toX}px, ${toY}px)`;
      onComplete?.();
      return () => {};
    }
    
    return createAnimation(
      `node-position-${nodeId}`,
      animationConfig.duration.medium,
      (progress) => {
        const x = fromX + (toX - fromX) * progress;
        const y = fromY + (toY - fromY) * progress;
        
        element.style.transform = `translate(${x}px, ${y}px)`;
      },
      onComplete,
      animationConfig.easing.easeOut
    );
  }, [animationConfig, createAnimation]);
  
  // 关系动画
  const animateRelation = useCallback((
    relationId: string,
    pathElement: SVGPathElement,
    onComplete?: () => void
  ) => {
    if (!animationConfig.enabled) {
      onComplete?.();
      return () => {};
    }
    
    const pathLength = pathElement.getTotalLength();
    
    // 初始状态
    pathElement.style.strokeDasharray = pathLength.toString();
    pathElement.style.strokeDashoffset = pathLength.toString();
    
    return createAnimation(
      `relation-${relationId}`,
      animationConfig.duration.long,
      (progress) => {
        const offset = pathLength * (1 - progress);
        pathElement.style.strokeDashoffset = offset.toString();
      },
      () => {
        // 动画完成后移除dash样式
        pathElement.style.strokeDasharray = '';
        pathElement.style.strokeDashoffset = '';
        onComplete?.();
      },
      animationConfig.easing.easeOut
    );
  }, [animationConfig, createAnimation]);
  
  // 分组展开/折叠动画
  const animateGroupToggle = useCallback((
    groupId: string,
    element: SVGElement,
    isExpanding: boolean,
    onComplete?: () => void
  ) => {
    if (!animationConfig.enabled) {
      onComplete?.();
      return () => {};
    }
    
    const fromScale = isExpanding ? 0.8 : 1;
    const toScale = isExpanding ? 1 : 0.8;
    const fromOpacity = isExpanding ? 0.5 : 1;
    const toOpacity = isExpanding ? 1 : 0.5;
    
    return createAnimation(
      `group-toggle-${groupId}`,
      animationConfig.duration.medium,
      (progress) => {
        const scale = fromScale + (toScale - fromScale) * progress;
        const opacity = fromOpacity + (toOpacity - fromOpacity) * progress;
        
        element.style.transform = `scale(${scale})`;
        element.style.opacity = opacity.toString();
      },
      onComplete,
      animationConfig.easing.easeInOut
    );
  }, [animationConfig, createAnimation]);
  
  // 悬停动画
  const animateHover = useCallback((
    elementId: string,
    element: SVGElement,
    isHovering: boolean,
    onComplete?: () => void
  ) => {
    if (!animationConfig.enabled) {
      const scale = isHovering ? 1.1 : 1;
      element.style.transform = `scale(${scale})`;
      onComplete?.();
      return () => {};
    }
    
    const fromScale = isHovering ? 1 : 1.1;
    const toScale = isHovering ? 1.1 : 1;
    
    return createAnimation(
      `hover-${elementId}`,
      animationConfig.duration.short,
      (progress) => {
        const scale = fromScale + (toScale - fromScale) * progress;
        element.style.transform = `scale(${scale})`;
      },
      onComplete,
      animationConfig.easing.easeOut
    );
  }, [animationConfig, createAnimation]);
  
  // 选中动画
  const animateSelection = useCallback((
    elementId: string,
    element: SVGElement,
    isSelected: boolean,
    onComplete?: () => void
  ) => {
    if (!animationConfig.enabled) {
      onComplete?.();
      return () => {};
    }
    
    // 创建脉冲效果
    let pulseCount = 0;
    const maxPulses = 3;
    
    const pulse = () => {
      if (pulseCount >= maxPulses) {
        onComplete?.();
        return;
      }
      
      createAnimation(
        `selection-pulse-${elementId}-${pulseCount}`,
        animationConfig.duration.short,
        (progress) => {
          const scale = 1 + 0.1 * Math.sin(progress * Math.PI);
          element.style.transform = `scale(${scale})`;
        },
        () => {
          pulseCount++;
          if (pulseCount < maxPulses) {
            setTimeout(pulse, 50);
          } else {
            element.style.transform = 'scale(1)';
            onComplete?.();
          }
        },
        animationConfig.easing.easeInOut
      );
    };
    
    if (isSelected) {
      pulse();
    } else {
      onComplete?.();
    }
    
    return () => {};
  }, [animationConfig, createAnimation]);
  
  // 布局变化动画
  const animateLayoutChange = useCallback((
    elements: Array<{
      id: string;
      element: SVGElement;
      fromX: number;
      fromY: number;
      toX: number;
      toY: number;
    }>,
    onComplete?: () => void
  ) => {
    if (!animationConfig.enabled || elements.length === 0) {
      elements.forEach(({ element, toX, toY }) => {
        element.style.transform = `translate(${toX}px, ${toY}px)`;
      });
      onComplete?.();
      return () => {};
    }
    
    let completedCount = 0;
    const totalCount = elements.length;
    
    const cancelFunctions = elements.map(({ id, element, fromX, fromY, toX, toY }) => {
      return animateNodePosition(
        id,
        element,
        fromX,
        fromY,
        toX,
        toY,
        () => {
          completedCount++;
          if (completedCount === totalCount) {
            onComplete?.();
          }
        }
      );
    });
    
    return () => {
      cancelFunctions.forEach(cancel => cancel());
    };
  }, [animationConfig, animateNodePosition]);
  
  // 获取动画状态
  const getAnimationState = useCallback((id: string) => {
    return animationStateRef.current.get(id);
  }, []);
  
  // 取消所有动画
  const cancelAllAnimations = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    animationStateRef.current.clear();
  }, []);
  
  return {
    config: animationConfig,
    createAnimation,
    animateNodeEnter,
    animateNodeExit,
    animateNodePosition,
    animateRelation,
    animateGroupToggle,
    animateHover,
    animateSelection,
    animateLayoutChange,
    getAnimationState,
    cancelAllAnimations
  };
}

/**
 * 应用缓动函数
 */
function applyEasing(progress: number, easing: string): number {
  // 简化的缓动函数实现
  switch (easing) {
    case 'linear':
      return progress;
    case 'ease-in':
      return progress * progress;
    case 'ease-out':
      return 1 - Math.pow(1 - progress, 2);
    case 'ease-in-out':
      return progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    case 'bounce':
      if (progress < 1 / 2.75) {
        return 7.5625 * progress * progress;
      } else if (progress < 2 / 2.75) {
        return 7.5625 * (progress -= 1.5 / 2.75) * progress + 0.75;
      } else if (progress < 2.5 / 2.75) {
        return 7.5625 * (progress -= 2.25 / 2.75) * progress + 0.9375;
      } else {
        return 7.5625 * (progress -= 2.625 / 2.75) * progress + 0.984375;
      }
    default:
      return progress;
  }
}