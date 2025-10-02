import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GraphEditorProps } from '../../types';
import { GraphModel } from '../../models/GraphModel';
import { GraphLayoutEngine } from '../../layout/GraphLayoutEngine';
import { GraphNode, GraphRelation, DataSource } from '../../types/core';
import { GraphViewer } from '../GraphViewer';
import { GraphToolbar } from '../controls/GraphToolbar';
import { GraphMinimap } from '../controls/GraphMinimap';
import { GraphSearch } from '../controls/GraphSearch';
import { GraphFilter } from '../controls/GraphFilter';
import { GraphLegend } from '../controls/GraphLegend';
import { GraphTooltip } from '../utils/GraphTooltip';
import { GraphContextMenu } from '../utils/GraphContextMenu';

/**
 * 编辑模式
 */
type EditMode = 'view' | 'edit' | 'select' | 'pan' | 'zoom';

/**
 * 选择状态
 */
type SelectionState = {
  nodes: Set<string>;
  relations: Set<string>;
  groups: Set<string>;
};

/**
 * 图谱编辑器组件
 */
export const GraphEditor: React.FC<GraphEditorProps> = ({
  model,
  layoutEngine,
  onModelChange,
  onLayoutChange,
  editMode: initialEditMode = 'view',
  allowEdit = true,
  allowDelete = true,
  allowCreate = true,
  showToolbar = true,
  showMinimap = true,
  showSearch = true,
  showFilter = true,
  showLegend = true,
  toolbarPosition = 'top-left',
  minimapPosition = 'bottom-right',
  searchPosition = 'top-right',
  filterPosition = 'left',
  legendPosition = 'bottom-right',
  autoSave = false,
  autoSaveInterval = 5000,
  undoRedoLimit = 50,
  theme = 'light',
  className,
  style,
  onSelectionChange,
  onEditModeChange,
  onSave,
  onLoad,
  onExport,
  onImport
}) => {
  const [editMode, setEditMode] = useState<EditMode>(initialEditMode);
  const [selection, setSelection] = useState<SelectionState>({
    nodes: new Set(),
    relations: new Set(),
    groups: new Set()
  });
  const [isModified, setIsModified] = useState(false);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; content: React.ReactNode } | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; items: any[] } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<any>({});
  
  const containerRef = useRef<HTMLDivElement>(null);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const baseClass = 'graph-editor';
  const classes = [
    baseClass,
    `${baseClass}--${editMode}`,
    `${baseClass}--${theme}`,
    isModified ? `${baseClass}--modified` : '',
    className
  ].filter(Boolean).join(' ');

  // 处理编辑模式变化
  const handleEditModeChange = useCallback((newMode: EditMode) => {
    setEditMode(newMode);
    onEditModeChange?.(newMode);
  }, [onEditModeChange]);

  // 处理选择变化
  const handleSelectionChange = useCallback((newSelection: SelectionState) => {
    setSelection(newSelection);
    onSelectionChange?.(newSelection);
  }, [onSelectionChange]);

  // 处理模型变化
  const handleModelChange = useCallback((newModel: GraphModel) => {
    onModelChange?.(newModel);
    setIsModified(true);
    
    // 自动保存
    if (autoSave) {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
      autoSaveTimerRef.current = setTimeout(() => {
        onSave?.(newModel);
        setIsModified(false);
      }, autoSaveInterval);
    }
  }, [onModelChange, autoSave, autoSaveInterval, onSave]);

  // 处理节点点击
  const handleNodeClick = useCallback((node: GraphNode, event: React.MouseEvent) => {
    if (editMode === 'select') {
      const newSelection = { ...selection };
      if (event.ctrlKey || event.metaKey) {
        // 多选
        if (newSelection.nodes.has(node.id)) {
          newSelection.nodes.delete(node.id);
        } else {
          newSelection.nodes.add(node.id);
        }
      } else {
        // 单选
        newSelection.nodes.clear();
        newSelection.relations.clear();
        newSelection.groups.clear();
        newSelection.nodes.add(node.id);
      }
      handleSelectionChange(newSelection);
    }
  }, [editMode, selection, handleSelectionChange]);

  // 处理节点双击
  const handleNodeDoubleClick = useCallback((node: GraphNode, event: React.MouseEvent) => {
    if (allowEdit && editMode === 'edit') {
      // 进入节点编辑模式
      // TODO: 实现节点编辑对话框
    }
  }, [allowEdit, editMode]);

  // 处理节点右键菜单
  const handleNodeContextMenu = useCallback((node: GraphNode, event: React.MouseEvent) => {
    event.preventDefault();
    
    const items = [];
    
    if (allowEdit) {
      items.push(
        { label: '编辑', onClick: () => console.log('编辑节点', node.id) },
        { label: '复制', onClick: () => console.log('复制节点', node.id) }
      );
    }
    
    if (allowDelete) {
      items.push(
        { type: 'separator' },
        { label: '删除', onClick: () => console.log('删除节点', node.id), danger: true }
      );
    }
    
    items.push(
      { type: 'separator' },
      { label: '查看详情', onClick: () => console.log('查看节点详情', node.id) },
      { label: '设为中心', onClick: () => console.log('设为中心节点', node.id) }
    );
    
    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      items
    });
  }, [allowEdit, allowDelete]);

  // 处理关系点击
  const handleRelationClick = useCallback((relation: GraphRelation, event: React.MouseEvent) => {
    if (editMode === 'select') {
      const newSelection = { ...selection };
      if (event.ctrlKey || event.metaKey) {
        // 多选
        if (newSelection.relations.has(relation.id)) {
          newSelection.relations.delete(relation.id);
        } else {
          newSelection.relations.add(relation.id);
        }
      } else {
        // 单选
        newSelection.nodes.clear();
        newSelection.relations.clear();
        newSelection.groups.clear();
        newSelection.relations.add(relation.id);
      }
      handleSelectionChange(newSelection);
    }
  }, [editMode, selection, handleSelectionChange]);

  // 处理画布点击
  const handleCanvasClick = useCallback((event: React.MouseEvent) => {
    if (editMode === 'select') {
      // 清空选择
      handleSelectionChange({
        nodes: new Set(),
        relations: new Set(),
        groups: new Set()
      });
    }
    
    // 隐藏上下文菜单
    setContextMenu(null);
  }, [editMode, handleSelectionChange]);

  // 处理工具栏操作
  const handleToolbarAction = useCallback((action: string, ...args: any[]) => {
    switch (action) {
      case 'save':
        onSave?.(model);
        setIsModified(false);
        break;
        
      case 'load':
        onLoad?.();
        break;
        
      case 'export':
        onExport?.(model);
        break;
        
      case 'import':
        onImport?.();
        break;
        
      case 'undo':
        // TODO: 实现撤销
        break;
        
      case 'redo':
        // TODO: 实现重做
        break;
        
      case 'delete':
        if (allowDelete) {
          // 删除选中的元素
          const newModel = model.clone();
          selection.nodes.forEach(nodeId => newModel.removeNode(nodeId));
          selection.relations.forEach(relationId => newModel.removeRelation(relationId));
          handleModelChange(newModel);
          handleSelectionChange({
            nodes: new Set(),
            relations: new Set(),
            groups: new Set()
          });
        }
        break;
        
      case 'selectAll':
        if (editMode === 'select') {
          const allNodes = new Set(model.getNodes().map(n => n.id));
          const allRelations = new Set(model.getRelations().map(r => r.id));
          handleSelectionChange({
            nodes: allNodes,
            relations: allRelations,
            groups: new Set()
          });
        }
        break;
        
      case 'editMode':
        handleEditModeChange(args[0]);
        break;
    }
  }, [model, selection, allowDelete, editMode, handleModelChange, handleSelectionChange, handleEditModeChange, onSave, onLoad, onExport, onImport]);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case 's':
            event.preventDefault();
            handleToolbarAction('save');
            break;
            
          case 'z':
            event.preventDefault();
            if (event.shiftKey) {
              handleToolbarAction('redo');
            } else {
              handleToolbarAction('undo');
            }
            break;
            
          case 'a':
            event.preventDefault();
            handleToolbarAction('selectAll');
            break;
        }
      } else {
        switch (event.key) {
          case 'Delete':
          case 'Backspace':
            if (selection.nodes.size > 0 || selection.relations.size > 0) {
              event.preventDefault();
              handleToolbarAction('delete');
            }
            break;
            
          case 'Escape':
            setContextMenu(null);
            setTooltip(null);
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleToolbarAction, selection]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className={classes} style={style}>
      {/* 主视图 */}
      <GraphViewer
        model={model}
        layoutEngine={layoutEngine}
        onModelChange={handleModelChange}
        onLayoutChange={onLayoutChange}
        searchQuery={searchQuery}
        filters={filters}
        selectedNodes={Array.from(selection.nodes)}
        selectedRelations={Array.from(selection.relations)}
        onNodeClick={handleNodeClick}
        onNodeDoubleClick={handleNodeDoubleClick}
        onNodeContextMenu={handleNodeContextMenu}
        onRelationClick={handleRelationClick}
        onCanvasClick={handleCanvasClick}
        theme={theme}
        className={`${baseClass}__viewer`}
      />

      {/* 工具栏 */}
      {showToolbar && (
        <GraphToolbar
          position={toolbarPosition}
          editMode={editMode}
          canUndo={false} // TODO: 实现历史记录
          canRedo={false} // TODO: 实现历史记录
          hasSelection={selection.nodes.size > 0 || selection.relations.size > 0}
          isModified={isModified}
          allowEdit={allowEdit}
          allowDelete={allowDelete}
          allowCreate={allowCreate}
          onAction={handleToolbarAction}
          theme={theme}
          className={`${baseClass}__toolbar`}
        />
      )}

      {/* 缩略图 */}
      {showMinimap && (
        <GraphMinimap
          model={model}
          layoutEngine={layoutEngine}
          position={minimapPosition}
          theme={theme}
          className={`${baseClass}__minimap`}
        />
      )}

      {/* 搜索 */}
      {showSearch && (
        <GraphSearch
          nodes={model.getNodes()}
          relations={model.getRelations()}
          query={searchQuery}
          onQueryChange={setSearchQuery}
          position={searchPosition}
          theme={theme}
          className={`${baseClass}__search`}
        />
      )}

      {/* 过滤器 */}
      {showFilter && (
        <GraphFilter
          nodes={model.getNodes()}
          relations={model.getRelations()}
          filters={filters}
          onFiltersChange={setFilters}
          position={filterPosition}
          theme={theme}
          className={`${baseClass}__filter`}
        />
      )}

      {/* 图例 */}
      {showLegend && (
        <GraphLegend
          nodes={model.getNodes()}
          relations={model.getRelations()}
          position={legendPosition}
          theme={theme}
          className={`${baseClass}__legend`}
        />
      )}

      {/* 工具提示 */}
      {tooltip && (
        <GraphTooltip
          x={tooltip.x}
          y={tooltip.y}
          content={tooltip.content}
          theme={theme}
        />
      )}

      {/* 上下文菜单 */}
      {contextMenu && (
        <GraphContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenu.items}
          onClose={() => setContextMenu(null)}
          theme={theme}
        />
      )}
    </div>
  );
};

export default GraphEditor;