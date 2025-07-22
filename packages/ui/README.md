# @gsnjs/ui

基于React的知识图谱可视化UI组件库，提供高性能的图谱渲染、交互和编辑功能。

## 特性

- 🚀 **高性能渲染** - 基于Canvas和SVG的混合渲染，支持大规模图谱数据
- 🎨 **丰富的组件** - 提供完整的图谱可视化组件生态
- 🛠️ **强大的编辑功能** - 支持节点、关系的增删改查和拖拽操作
- 🔍 **智能交互** - 内置搜索、过滤、缩略图等交互组件
- 🎯 **TypeScript支持** - 完整的类型定义，提供优秀的开发体验
- 🌈 **主题系统** - 支持浅色/深色主题，可自定义样式
- ♿ **无障碍访问** - 遵循WCAG标准，支持键盘导航和屏幕阅读器
- 📱 **响应式设计** - 适配桌面端和移动端

## 安装

```bash
npm install @gsnjs/ui @gsnjs/core
# 或
yarn add @gsnjs/ui @gsnjs/core
# 或
pnpm add @gsnjs/ui @gsnjs/core
```

## 快速开始

### 基础使用

```tsx
import React from 'react';
import { GraphViewer } from '@gsnjs/ui';
import '@gsnjs/ui/styles';

const App = () => {
  const graphData = {
    nodes: [
      { id: '1', label: '节点1', type: 'entity' },
      { id: '2', label: '节点2', type: 'concept' }
    ],
    relations: [
      { id: 'r1', source: '1', target: '2', label: '关联', type: 'related' }
    ],
    dataSources: [
      { id: 'ds1', name: '数据源1', description: '示例数据源' }
    ]
  };

  return (
    <div style={{ width: '100%', height: '600px' }}>
      <GraphViewer data={graphData} />
    </div>
  );
};

export default App;
```

### 图谱编辑器

```tsx
import React from 'react';
import { GraphEditor } from '@gsnjs/ui';
import '@gsnjs/ui/styles';

const EditorApp = () => {
  const handleSave = (data) => {
    console.log('保存图谱数据:', data);
  };

  return (
    <div style={{ width: '100%', height: '800px' }}>
      <GraphEditor
        data={graphData}
        onSave={handleSave}
        enableAutoSave
        showToolbar
        showMinimap
        showSearch
        showFilter
        showLegend
      />
    </div>
  );
};
```

### 图谱浏览器

```tsx
import React from 'react';
import { GraphExplorer } from '@gsnjs/ui';
import '@gsnjs/ui/styles';

const ExplorerApp = () => {
  return (
    <div style={{ width: '100%', height: '800px' }}>
      <GraphExplorer
        data={graphData}
        mode="overview" // overview | focus | path | neighborhood
        showBreadcrumb
        showStatistics
      />
    </div>
  );
};
```

## 核心组件

### GraphViewer

图谱查看器，提供基础的图谱渲染和交互功能。

```tsx
<GraphViewer
  data={graphData}
  layout="force" // force | circular | hierarchical | grid
  theme="light" // light | dark
  onNodeClick={(node) => console.log('节点点击:', node)}
  onRelationClick={(relation) => console.log('关系点击:', relation)}
/>
```

### GraphEditor

图谱编辑器，支持节点和关系的增删改查操作。

```tsx
<GraphEditor
  data={graphData}
  editable
  onSave={(data) => console.log('保存:', data)}
  onNodeAdd={(node) => console.log('添加节点:', node)}
  onNodeUpdate={(node) => console.log('更新节点:', node)}
  onNodeDelete={(nodeId) => console.log('删除节点:', nodeId)}
/>
```

### GraphExplorer

图谱浏览器，提供多种浏览模式和导航功能。

```tsx
<GraphExplorer
  data={graphData}
  mode="focus"
  focusNodeId="1"
  maxDepth={2}
  onModeChange={(mode) => console.log('模式切换:', mode)}
/>
```

## 控制组件

### GraphToolbar

工具栏组件，提供缩放、导入导出等操作。

```tsx
<GraphToolbar
  position="top-left"
  actions={['zoom-in', 'zoom-out', 'fit', 'export']}
  onAction={(action) => console.log('工具栏操作:', action)}
/>
```

### GraphMinimap

缩略图组件，显示图谱全貌和当前视口。

```tsx
<GraphMinimap
  position="bottom-right"
  width={200}
  height={150}
/>
```

### GraphSearch

搜索组件，支持节点和关系的搜索。

```tsx
<GraphSearch
  position="top-right"
  placeholder="搜索节点或关系..."
  onSearch={(query) => console.log('搜索:', query)}
/>
```

### GraphFilter

过滤组件，支持按类型、数据源等条件过滤。

```tsx
<GraphFilter
  position="left"
  filters={{
    nodeTypes: ['entity', 'concept'],
    relationTypes: ['related', 'contains'],
    dataSources: ['ds1', 'ds2']
  }}
  onFilterChange={(filters) => console.log('过滤条件:', filters)}
/>
```

### GraphLegend

图例组件，显示节点和关系类型说明。

```tsx
<GraphLegend
  position="bottom-left"
  showNodeTypes
  showRelationTypes
  showDataSources
/>
```

## Hooks

### useGraphTheme

主题管理Hook。

```tsx
import { useGraphTheme } from '@gsnjs/ui';

const MyComponent = () => {
  const { theme, setTheme, getNodeColor, getRelationColor } = useGraphTheme();
  
  return (
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      切换主题
    </button>
  );
};
```

### useGraphAnimation

动画管理Hook。

```tsx
import { useGraphAnimation } from '@gsnjs/ui';

const MyComponent = () => {
  const { createNodeAnimation, createRelationAnimation } = useGraphAnimation();
  
  const animateNode = (nodeId) => {
    createNodeAnimation(nodeId, 'enter');
  };
  
  return <button onClick={() => animateNode('1')}>动画演示</button>;
};
```

### useGraphPerformance

性能优化Hook。

```tsx
import { useGraphPerformance } from '@gsnjs/ui';

const MyComponent = () => {
  const { 
    enableVirtualization, 
    enableLOD, 
    getPerformanceStats 
  } = useGraphPerformance();
  
  const stats = getPerformanceStats();
  
  return (
    <div>
      <p>FPS: {stats.fps}</p>
      <p>渲染时间: {stats.renderTime}ms</p>
    </div>
  );
};
```

## 工具组件

### GraphTooltip

工具提示组件。

```tsx
import { useTooltip } from '@gsnjs/ui';

const MyComponent = () => {
  const { showTooltip, hideTooltip } = useTooltip();
  
  const handleNodeHover = (node, event) => {
    showTooltip({
      content: `节点: ${node.label}`,
      position: { x: event.clientX, y: event.clientY }
    });
  };
  
  return <div onMouseEnter={handleNodeHover}>悬停显示提示</div>;
};
```

### GraphContextMenu

右键菜单组件。

```tsx
import { useContextMenu, createMenuItem } from '@gsnjs/ui';

const MyComponent = () => {
  const { showContextMenu } = useContextMenu();
  
  const handleRightClick = (event) => {
    const menuItems = [
      createMenuItem('编辑', () => console.log('编辑')),
      createMenuItem('删除', () => console.log('删除'), { danger: true })
    ];
    
    showContextMenu({
      items: menuItems,
      position: { x: event.clientX, y: event.clientY }
    });
  };
  
  return <div onContextMenu={handleRightClick}>右键显示菜单</div>;
};
```

## 主题定制

### CSS变量

组件库使用CSS变量支持主题定制：

```css
:root {
  /* 颜色 */
  --graph-bg-primary: #ffffff;
  --graph-text-primary: #262626;
  --graph-accent-primary: #1890ff;
  
  /* 间距 */
  --graph-spacing-sm: 8px;
  --graph-spacing-md: 12px;
  --graph-spacing-lg: 16px;
  
  /* 动画 */
  --graph-transition-fast: 0.15s ease;
  --graph-transition-normal: 0.3s ease;
}

/* 深色主题 */
[data-theme="dark"] {
  --graph-bg-primary: #141414;
  --graph-text-primary: #ffffff;
  --graph-accent-primary: #177ddc;
}
```

### 自定义主题

```tsx
import { GraphViewer } from '@gsnjs/ui';

const customTheme = {
  name: 'custom',
  colors: {
    background: '#f0f2f5',
    text: '#333333',
    accent: '#722ed1'
  },
  nodeColors: {
    entity: '#1890ff',
    concept: '#52c41a',
    event: '#faad14'
  },
  relationColors: {
    related: '#8c8c8c',
    contains: '#1890ff',
    causes: '#ff4d4f'
  }
};

<GraphViewer data={graphData} theme={customTheme} />
```

## 性能优化

### 大规模数据处理

```tsx
<GraphViewer
  data={largeGraphData}
  performance={{
    enableVirtualization: true, // 启用虚拟化
    enableLOD: true, // 启用细节层次
    enableBatching: true, // 启用批量渲染
    maxVisibleNodes: 1000, // 最大可见节点数
    renderThrottle: 16 // 渲染节流间隔(ms)
  }}
/>
```

### 内存管理

```tsx
import { usePerformanceMonitor } from '@gsnjs/ui';

const MyComponent = () => {
  const { memoryUsage, optimizeMemory } = usePerformanceMonitor();
  
  useEffect(() => {
    if (memoryUsage > 100) { // MB
      optimizeMemory();
    }
  }, [memoryUsage]);
  
  return <div>内存使用: {memoryUsage}MB</div>;
};
```

## 无障碍访问

组件库遵循WCAG 2.1标准，支持：

- 键盘导航
- 屏幕阅读器
- 高对比度模式
- 焦点管理

```tsx
<GraphViewer
  data={graphData}
  accessibility={{
    enableKeyboardNavigation: true,
    enableScreenReader: true,
    enableHighContrast: true,
    announceChanges: true
  }}
/>
```

## TypeScript支持

完整的类型定义：

```tsx
import type {
  GraphData,
  GraphNode,
  GraphRelation,
  GraphViewerProps,
  GraphTheme
} from '@gsnjs/ui';

interface MyGraphProps {
  data: GraphData;
  theme?: GraphTheme;
  onNodeClick?: (node: GraphNode) => void;
}

const MyGraph: React.FC<MyGraphProps> = ({ data, theme, onNodeClick }) => {
  return <GraphViewer data={data} theme={theme} onNodeClick={onNodeClick} />;
};
```

## API参考

详细的API文档请参考：

- [GraphViewer API](./docs/api/GraphViewer.md)
- [GraphEditor API](./docs/api/GraphEditor.md)
- [GraphExplorer API](./docs/api/GraphExplorer.md)
- [Hooks API](./docs/api/hooks.md)
- [Types API](./docs/api/types.md)

## 示例

更多示例请查看：

- [基础示例](./examples/basic)
- [编辑器示例](./examples/editor)
- [浏览器示例](./examples/explorer)
- [主题定制示例](./examples/theming)
- [性能优化示例](./examples/performance)

## 贡献

欢迎贡献代码！请查看[贡献指南](../../CONTRIBUTING.md)。

## 许可证

MIT License