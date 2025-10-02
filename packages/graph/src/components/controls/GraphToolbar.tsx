import React from 'react';
import { GraphToolbarProps } from '../../types';

/**
 * 图谱工具栏组件
 */
export const GraphToolbar: React.FC<GraphToolbarProps> = ({
  onZoomIn,
  onZoomOut,
  onZoomFit,
  onZoomReset,
  onToggleFullscreen,
  onExport,
  onImport,
  onUndo,
  onRedo,
  onCenterView,
  canUndo = false,
  canRedo = false,
  isFullscreen = false,
  customActions = [],
  position = 'top-left',
  orientation = 'horizontal',
  size = 'medium',
  theme = 'light',
  className,
  style
}) => {
  const baseClass = 'graph-toolbar';
  const classes = [
    baseClass,
    `${baseClass}--${position}`,
    `${baseClass}--${orientation}`,
    `${baseClass}--${size}`,
    `${baseClass}--${theme}`,
    className
  ].filter(Boolean).join(' ');

  const buttonClass = `${baseClass}__button`;
  const separatorClass = `${baseClass}__separator`;

  return (
    <div className={classes} style={style}>
      {/* 缩放控制 */}
      <div className={`${baseClass}__group`}>
        <button
          className={buttonClass}
          onClick={onZoomIn}
          title="放大"
          aria-label="放大"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 3a1 1 0 0 1 1 1v3h3a1 1 0 1 1 0 2H9v3a1 1 0 1 1-2 0V9H4a1 1 0 1 1 0-2h3V4a1 1 0 0 1 1-1z"/>
          </svg>
        </button>
        
        <button
          className={buttonClass}
          onClick={onZoomOut}
          title="缩小"
          aria-label="缩小"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M4 7a1 1 0 0 0 0 2h8a1 1 0 1 0 0-2H4z"/>
          </svg>
        </button>
        
        <button
          className={buttonClass}
          onClick={onZoomFit}
          title="适应窗口"
          aria-label="适应窗口"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M1 3a2 2 0 0 1 2-2h2.5a.5.5 0 0 1 0 1H3a1 1 0 0 0-1 1v2.5a.5.5 0 0 1-1 0V3zm12 0a1 1 0 0 0-1-1h-2.5a.5.5 0 0 1 0-1H13a2 2 0 0 1 2 2v2.5a.5.5 0 0 1-1 0V3zM1 13a2 2 0 0 0 2 2h2.5a.5.5 0 0 0 0-1H3a1 1 0 0 1-1-1v-2.5a.5.5 0 0 0-1 0V13zm14 0a2 2 0 0 1-2 2h-2.5a.5.5 0 0 1 0-1H13a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0V13z"/>
          </svg>
        </button>
        
        <button
          className={buttonClass}
          onClick={onZoomReset}
          title="重置缩放"
          aria-label="重置缩放"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z"/>
            <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z"/>
          </svg>
        </button>
      </div>

      <div className={separatorClass} />

      {/* 视图控制 */}
      <div className={`${baseClass}__group`}>
        <button
          className={buttonClass}
          onClick={onCenterView}
          title="居中视图"
          aria-label="居中视图"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 1a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 1zm0 12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13zm7-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5zM3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8zm10.657-5.657a.5.5 0 0 1 0 .707l-1.414 1.415a.5.5 0 1 1-.707-.708l1.414-1.414a.5.5 0 0 1 .707 0zm-9.193 9.193a.5.5 0 0 1 0 .707L3.05 13.657a.5.5 0 0 1-.707-.707l1.414-1.414a.5.5 0 0 1 .707 0zm9.193 2.121a.5.5 0 0 1-.707 0l-1.414-1.414a.5.5 0 0 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .707zM4.464 4.465a.5.5 0 0 1-.707 0L2.343 3.05a.5.5 0 1 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .708z"/>
            <circle cx="8" cy="8" r="2"/>
          </svg>
        </button>
        
        <button
          className={`${buttonClass} ${isFullscreen ? `${buttonClass}--active` : ''}`}
          onClick={onToggleFullscreen}
          title={isFullscreen ? "退出全屏" : "全屏"}
          aria-label={isFullscreen ? "退出全屏" : "全屏"}
        >
          {isFullscreen ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M5.5 0a.5.5 0 0 1 .5.5v4A1.5 1.5 0 0 1 4.5 6h-4a.5.5 0 0 1 0-1h4a.5.5 0 0 0 .5-.5v-4a.5.5 0 0 1 .5-.5zm5 0a.5.5 0 0 1 .5.5v4a.5.5 0 0 0 .5.5h4a.5.5 0 0 1 0 1h-4A1.5 1.5 0 0 1 10 4.5v-4a.5.5 0 0 1 .5-.5zM0 10.5a.5.5 0 0 1 .5-.5h4A1.5 1.5 0 0 1 6 11.5v4a.5.5 0 0 1-1 0v-4a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 1-.5-.5zm10 1a1.5 1.5 0 0 1 1.5-1.5h4a.5.5 0 0 1 0 1h-4a.5.5 0 0 0-.5.5v4a.5.5 0 0 1-1 0v-4z"/>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M1.5 1a.5.5 0 0 0-.5.5v4a.5.5 0 0 1-1 0v-4A1.5 1.5 0 0 1 1.5 0h4a.5.5 0 0 1 0 1h-4zM10 .5a.5.5 0 0 1 .5-.5h4A1.5 1.5 0 0 1 16 1.5v4a.5.5 0 0 1-1 0v-4a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 1-.5-.5zM.5 10a.5.5 0 0 1 .5.5v4a.5.5 0 0 0 .5.5h4a.5.5 0 0 1 0 1h-4A1.5 1.5 0 0 1 0 14.5v-4a.5.5 0 0 1 .5-.5zm15 0a.5.5 0 0 1 .5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a.5.5 0 0 1 0-1h4a.5.5 0 0 0 .5-.5v-4a.5.5 0 0 1 .5-.5z"/>
            </svg>
          )}
        </button>
      </div>

      <div className={separatorClass} />

      {/* 编辑控制 */}
      <div className={`${baseClass}__group`}>
        <button
          className={`${buttonClass} ${!canUndo ? `${buttonClass}--disabled` : ''}`}
          onClick={onUndo}
          disabled={!canUndo}
          title="撤销"
          aria-label="撤销"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 3a5 5 0 1 1-4.546 2.914.5.5 0 0 0-.908-.417A6 6 0 1 0 8 2v1z"/>
            <path d="M8 4.466V.534a.25.25 0 0 0-.41-.192L5.23 2.308a.25.25 0 0 0 0 .384l2.36 1.966A.25.25 0 0 0 8 4.466z"/>
          </svg>
        </button>
        
        <button
          className={`${buttonClass} ${!canRedo ? `${buttonClass}--disabled` : ''}`}
          onClick={onRedo}
          disabled={!canRedo}
          title="重做"
          aria-label="重做"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z"/>
            <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z"/>
          </svg>
        </button>
      </div>

      <div className={separatorClass} />

      {/* 文件操作 */}
      <div className={`${baseClass}__group`}>
        <button
          className={buttonClass}
          onClick={onImport}
          title="导入"
          aria-label="导入"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
            <path d="M7.646 1.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 2.707V11.5a.5.5 0 0 1-1 0V2.707L5.354 4.854a.5.5 0 1 1-.708-.708l3-3z"/>
          </svg>
        </button>
        
        <button
          className={buttonClass}
          onClick={onExport}
          title="导出"
          aria-label="导出"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
            <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>
          </svg>
        </button>
      </div>

      {/* 自定义操作 */}
      {customActions.length > 0 && (
        <>
          <div className={separatorClass} />
          <div className={`${baseClass}__group`}>
            {customActions.map((action, index) => (
              <button
                key={index}
                className={`${buttonClass} ${action.className || ''}`}
                onClick={action.onClick}
                disabled={action.disabled}
                title={action.tooltip}
                aria-label={action.label}
              >
                {action.icon ? (
                  typeof action.icon === 'string' ? (
                    <span dangerouslySetInnerHTML={{ __html: action.icon }} />
                  ) : (
                    action.icon
                  )
                ) : (
                  action.label
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default GraphToolbar;