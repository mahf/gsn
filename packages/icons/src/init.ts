/**
 * 图标系统初始化
 */

/**
 * 初始化图标系统
 * 确保 SVG sprite 容器存在
 */
export function initIcons(): void {
  if (typeof document === 'undefined') {
    // 服务端渲染环境下不执行
    return;
  }
  
  const existingContainer = document.querySelector('#__svg__icons__dom__');
  if (existingContainer) {
    // 容器已存在，无需重复创建
    return;
  }
  
  // 创建 SVG sprite 容器
  const svgContainer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgContainer.id = '__svg__icons__dom__';
  svgContainer.style.position = 'absolute';
  svgContainer.style.width = '0';
  svgContainer.style.height = '0';
  svgContainer.style.overflow = 'hidden';
  svgContainer.setAttribute('aria-hidden', 'true');
  
  // 插入到 body 末尾
  document.body.appendChild(svgContainer);
}

/**
 * 清理图标系统
 * 移除 SVG sprite 容器
 */
export function cleanupIcons(): void {
  if (typeof document === 'undefined') {
    return;
  }
  
  const container = document.querySelector('#__svg__icons__dom__');
  if (container) {
    container.remove();
  }
}

/**
 * 检查图标系统是否已初始化
 */
export function isIconsInitialized(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  
  return !!document.querySelector('#__svg__icons__dom__');
}

/**
 * 自动初始化（在浏览器环境下）
 */
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  // 确保 DOM 加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initIcons);
  } else {
    initIcons();
  }
}