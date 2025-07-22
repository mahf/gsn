import type { PlateEditor, PlatePlugin, Value } from '@platejs/react';
import type { TElement, TText } from '@platejs/core';

// Base editor types
export interface EditorConfig {
  plugins?: PlatePlugin[];
  initialValue?: Value;
  placeholder?: string;
  readOnly?: boolean;
  autoFocus?: boolean;
  spellCheck?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

// Editor instance type
export type GSNEditor = PlateEditor;

// Node types
export interface GSNElement extends TElement {
  id?: string;
  type: string;
  children: GSNNode[];
}

export interface GSNText extends TText {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
  color?: string;
  backgroundColor?: string;
  fontSize?: string;
  fontFamily?: string;
}

export type GSNNode = GSNElement | GSNText;

// Plugin configuration types
export interface PluginConfig {
  enabled: boolean;
  options?: Record<string, any>;
}

export interface EditorPluginConfig {
  basicNodes?: PluginConfig;
  basicStyles?: PluginConfig;
  autoformat?: PluginConfig;
  list?: PluginConfig;
  link?: PluginConfig;
  table?: PluginConfig;
  codeBlock?: PluginConfig;
  media?: PluginConfig;
  mention?: PluginConfig;
  emoji?: PluginConfig;
  excalidraw?: PluginConfig;
  math?: PluginConfig;
  markdown?: PluginConfig;
  csv?: PluginConfig;
  docx?: PluginConfig;
  juice?: PluginConfig;
  dnd?: PluginConfig;
  findReplace?: PluginConfig;
  floating?: PluginConfig;
  indent?: PluginConfig;
  layout?: PluginConfig;
  resizable?: PluginConfig;
  selection?: PluginConfig;
  slashCommand?: PluginConfig;
  suggestion?: PluginConfig;
  tabbable?: PluginConfig;
  toggle?: PluginConfig;
  yjs?: PluginConfig;
}

// Toolbar types
export interface ToolbarConfig {
  enabled: boolean;
  position?: 'top' | 'bottom' | 'floating';
  items?: ToolbarItem[];
}

export interface ToolbarItem {
  type: 'button' | 'dropdown' | 'separator' | 'group';
  id: string;
  label?: string;
  icon?: React.ComponentType;
  action?: () => void;
  items?: ToolbarItem[];
  disabled?: boolean;
  visible?: boolean;
}

// Event types
export interface EditorChangeEvent {
  value: Value;
  editor: GSNEditor;
}

export interface EditorFocusEvent {
  editor: GSNEditor;
}

export interface EditorBlurEvent {
  editor: GSNEditor;
}

// Hook return types
export interface UseEditorReturn {
  editor: GSNEditor;
  value: Value;
  setValue: (value: Value) => void;
  isReady: boolean;
  isFocused: boolean;
  isEmpty: boolean;
}

// Component prop types
export interface EditorProps extends EditorConfig {
  onChange?: (event: EditorChangeEvent) => void;
  onFocus?: (event: EditorFocusEvent) => void;
  onBlur?: (event: EditorBlurEvent) => void;
  onReady?: (editor: GSNEditor) => void;
}

export interface ToolbarProps {
  editor?: GSNEditor;
  config?: ToolbarConfig;
  className?: string;
  style?: React.CSSProperties;
}

export interface FloatingToolbarProps extends ToolbarProps {
  placement?: 'top' | 'bottom' | 'left' | 'right';
  offset?: number;
  delay?: number;
}

export interface FixedToolbarProps extends ToolbarProps {
  position?: 'top' | 'bottom';
  sticky?: boolean;
}