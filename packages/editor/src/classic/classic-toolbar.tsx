'use client';

import React from 'react';
import {
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  TextFormattingGroup,
  BlockFormattingGroup,
  ListFormattingGroup,
  HistoryGroup,
  type ToolbarProps,
} from '../components/toolbar';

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
      {/* 历史操作组 */}
      {showHistory && (
        <>
          <ToolbarGroup>
            <HistoryGroup />
          </ToolbarGroup>
          <ToolbarSeparator />
        </>
      )}

      {/* 文本格式化组 */}
      {showTextFormatting && (
        <>
          <ToolbarGroup>
            <TextFormattingGroup />
          </ToolbarGroup>
          <ToolbarSeparator />
        </>
      )}

      {/* 块格式化组 */}
      {showBlockFormatting && (
        <>
          <ToolbarGroup>
            <BlockFormattingGroup />
          </ToolbarGroup>
          <ToolbarSeparator />
        </>
      )}

      {/* 列表格式化组 */}
      {showListFormatting && (
        <>
          <ToolbarGroup>
            <ListFormattingGroup />
          </ToolbarGroup>
          {additionalGroups && <ToolbarSeparator />}
        </>
      )}

      {/* 额外的工具栏组 */}
      {additionalGroups}
    </Toolbar>
  );
};

export default ClassicToolbar;