/**
 * 图标类型定义
 */
export type IconType = 'lucide' | 'custom' | 'app' | 'social';

/**
 * Lucide 图标名称（示例，实际应根据使用的图标更新）
 */
export type LucideIconName = 'home' | 'user' | 'settings' | 'search' | 'menu';

/**
 * 自定义图标名称（示例，实际应根据 icons/custom 目录中的文件更新）
 */
export type CustomIconName = 'user' | 'logo';

/**
 * App 图标名称（基于 design/src/icons/app 目录）
 */
export type AppIconName = 
  | '3column'
  | 'add-bold'
  | 'add-circle'
  | 'add'
  | 'adjust'
  | 'arrow-double-left'
  | 'arrow-double-right'
  | 'arrow-down-bold'
  | 'arrow-down'
  | 'arrow-left-bold'
  | 'arrow-left-circle'
  | 'arrow-right-bold'
  | 'arrow-right-circle'
  | 'arrow-right'
  | 'arrow-up-bold'
  | 'arrow-up-circle'
  | 'ashbin'
  | 'attachment'
  | 'back'
  | 'bad'
  | 'bottom'
  | 'browse'
  | 'calendar'
  | 'camera'
  | 'caps-lock'
  | 'chart-bar'
  | 'chart-pie'
  | 'check-item'
  | 'close-bold'
  | 'close'
  | 'code'
  | 'color'
  | 'column-4'
  | 'column-horizontal'
  | 'column-vertical'
  | 'comment'
  | 'complete'
  | 'copy'
  | 'copy1'
  | 'cry'
  | 'customer-service'
  | 'cut'
  | 'dashboard'
  | 'data-view'
  | 'delete'
  | 'direction-down-circle'
  | 'direction-down'
  | 'direction-left'
  | 'direction-right'
  | 'direction-up'
  | 'discount'
  | 'download'
  | 'drag'
  | 'duplicate'
  | 'duplicate1'
  | 'edit'
  | 'electronics'
  | 'elipsis'
  | 'email'
  | 'error'
  | 'explain'
  | 'export'
  | 'eye-close'
  | 'fabulous'
  | 'favorite'
  | 'field-number'
  | 'field-select'
  | 'field-text'
  | 'file-add'
  | 'file-common'
  | 'file-delete'
  | 'file-open'
  | 'file'
  | 'film'
  | 'filter'
  | 'folder-close'
  | 'forward'
  | 'fullscreen-expand'
  | 'fullscreen-shrink'
  | 'good'
  | 'group'
  | 'help'
  | 'hide'
  | 'history'
  | 'home'
  | 'image-text'
  | 'import'
  | 'keyboard-26'
  | 'keyboard-9'
  | 'layers'
  | 'layout'
  | 'link'
  | 'loading'
  | 'lock'
  | 'map'
  | 'meh'
  | 'menu'
  | 'mic'
  | 'minus-bold'
  | 'minus-circle'
  | 'minus'
  | 'mobile-phone'
  | 'modular'
  | 'more'
  | 'move'
  | 'navigation'
  | 'notification'
  | 'operation'
  | 'pad'
  | 'pdf'
  | 'picture'
  | 'pin'
  | 'play'
  | 'print'
  | 'prompt'
  | 'refresh'
  | 'row-height'
  | 'run-in'
  | 'run-up'
  | 'save'
  | 'scanning'
  | 'search'
  | 'security'
  | 'select-bold'
  | 'select'
  | 'send'
  | 'setting'
  | 'share'
  | 'shouye-zhihui'
  | 'sign-out'
  | 'skip'
  | 'smile'
  | 'sorting'
  | 'stop'
  | 'success'
  | 'survey'
  | 'switch'
  | 'task'
  | 'telephone-out'
  | 'telephone'
  | 'text'
  | 'time'
  | 'toggle-left'
  | 'toggle-right'
  | 'top'
  | 'training'
  | 'unknown-file'
  | 'unlock'
  | 'upload'
  | 'user'
  | 'warning'
  | 'work'
  | 'zoom-in'
  | 'zoom-out';

/**
 * Social 图标名称
 */
export type SocialIconName = 'github';

/**
 * 图标名称联合类型
 */
export type IconName = 
  | `lucide:${LucideIconName}`
  | `custom:${CustomIconName}`
  | `app:${AppIconName}`
  | `social:${SocialIconName}`;

/**
 * 图标配置接口
 */
export interface IconConfig {
  /** 图标目录路径 */
  iconDirs: string[];
  /** 符号ID格式 */
  symbolId: string;
  /** 注入位置 */
  inject: 'body-first' | 'body-last';
  /** 自定义DOM ID */
  customDomId: string;
}