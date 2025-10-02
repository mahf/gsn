'use client';

import React from 'react';
import {
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  type ToolbarProps,
} from '../../ui/toolbar';
import { FixedToolbarButtons } from '../../ui/fixed-toolbar-buttons';

export interface ClassicToolbarProps extends Omit<ToolbarProps, 'children'> {
  /** Whether to show text formatting tools */
  showTextFormatting?: boolean;
  /** Whether to show block formatting tools */
  showBlockFormatting?: boolean;
  /** Whether to show list formatting tools */
  showListFormatting?: boolean;
  /** Whether to show history tools */
  showHistory?: boolean;
  /** Additional toolbar groups */
  additionalGroups?: React.ReactNode;
}

/**
 * Classic Toolbar - 经典编辑器工具栏
 * 提供传统富文本编辑器的工具栏布局
 */
export const ClassicToolbar: React.FC<ClassicToolbarProps> = ({
  showTextFormatting = true,
  showBlockFormatting = true,
  showListFormatting = true,
  showHistory = true,
  additionalGroups,
  ...props
}) => {
  return (
    <Toolbar {...props}>
      <FixedToolbarButtons />
      {additionalGroups}
    </Toolbar>
  );
};

export default ClassicToolbar;