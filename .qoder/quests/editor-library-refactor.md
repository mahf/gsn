# GSN 编辑器库重构 - 通用编辑器系统

## 概述

GSN 编辑器库是基于 Plate.js 构建的综合性统一富文本编辑器系统，旨在为多种编辑场景提供灵活的基础架构，包括经典编辑器、评论编辑器、文档编辑器和 Markdown 编辑器。该库将之前分散的编辑器包整合到一个统一、协调的系统中，同时保持向后兼容性并提供一致的 API。

### 核心目标
- 将多种编辑器类型统一到单个包中（`@gsnjs/editor`）
- 支持多样化使用场景：经典、评论、文档、Markdown、富文本等
- 保持与现有实现的向后兼容性
- 提供全面的 Storybook 文档和示例
- 利用 shadcn/ui 组件库确保 UI 设计的一致性

### 当前状态
✅ **基于 Plate.js 模板的良好结构实现**  
✅ **完善的 Storybook 配置和可运行的故事**  
✅ **通过设计系统正确集成 shadcn/ui**  
✅ **文件结构中未发现关键问题**  

## 架构设计

### 技术栈
- **核心框架**: Plate.js v49.x（富文本编辑器基础）
- **UI 库**: React 18.3.1 配合 TypeScript 5.9.2
- **设计系统**: 通过 @gsnjs/design 包集成的 shadcn/ui 组件
- **样式系统**: Tailwind CSS 配合 class-variance-authority (cva)
- **构建系统**: tsup 用于包构建
- **文档系统**: Storybook 8.2.8 用于组件展示

### 包结构

```mermaid
graph TD
    A[GSN Editor Library] --> B[Core Components]
    A --> C[Editor Variants]
    A --> D[Plugin System]
    A --> E[Design System]
    
    B --> B1[PlateEditor - Base editor component]
    B --> B2[EditorContainer - Wrapper with variants]
    B --> B3[Toolbar Components - Fixed/Floating toolbars]
    
    C --> C1[ClassicEditor - Traditional rich text]
    C --> C2[CommentEditor - Collaborative editing]
    C --> C3[DocumentEditor - Advanced document features]
    C --> C4[MarkdownEditor - Markdown support]
    
    D --> D1[Basic Nodes - Paragraph, heading, list]
    D --> D2[Formatting - Bold, italic, underline]
    D --> D3[Advanced - AI, media, tables]
    D --> D4[Utility - Export, search, collaboration]
    
    E --> E1[shadcn/ui Components]
    E --> E2[Custom UI Components]
    E --> E3[Design Tokens]
```

### 目录架构

```
packages/editor/src/
├── components/           # Editor implementations
│   ├── classic/         # Classic editor variant
│   ├── comment/         # Comment editor variant  
│   ├── document/        # Document editor variant
│   ├── markdown/        # Markdown editor variant
│   └── editor/          # Core editor components
├── hooks/               # React hooks (19 files)
├── plugins/             # Plugin configurations (57 files)
├── ui/                  # UI components (231 files)
├── types/               # TypeScript definitions
└── utils/               # Utility functions
```

## 编辑器类型和组件

### 1. 经典编辑器（Classic Editor）
**用途**: 提供传统富文本编辑体验，包含常用格式化功能

**核心特性**:
- 基础文本格式化（粗体、斜体、下划线）
- 标题和段落
- 有序和无序列表
- 链接和基础表格支持
- 可配置工具栏（顶部/浮动/无）

**组件接口**:
```typescript
interface ClassicEditorProps {
  id?: string
  value?: any[]
  onChange?: (value: any[]) => void
  readOnly?: boolean
  placeholder?: string
  variant?: 'default' | 'minimal' | 'full'
  toolbarPosition?: 'top' | 'floating' | 'none'
  showToolbar?: boolean
  showFloatingToolbar?: boolean
}
```

### 2. 评论编辑器（Comment Editor）
**用途**: 支持评论和提及的协作编辑

**核心特性**:
- 内联评论和建议
- 用户提及和通知
- 实时协作
- 评论线程
- 审核和批准工作流

### 3. 文档编辑器（Document Editor）
**用途**: 具备专业功能的高级文档创建

**核心特性**:
- AI 驱动的内容生成
- 高级媒体嵌入
- 目录生成
- 文档模板
- 导出功能（PDF、DOCX）
- 高级格式化选项

### 4. Markdown 编辑器（Markdown Editor）
**用途**: 专注于 Markdown 的编辑器，支持实时预览

**核心特性**:
- Markdown 语法高亮
- 实时预览模式
- GFM（GitHub 风格 Markdown）支持
- 代码块语法高亮
- 数学公式渲染

## 插件系统

### 插件分类

```mermaid
graph LR
    A[Plugin System] --> B[Basic Nodes]
    A --> C[Formatting]
    A --> D[Advanced]
    A --> E[Utility]
    
    B --> B1[Paragraph]
    B --> B2[Heading]
    B --> B3[List]
    B --> B4[Blockquote]
    
    C --> C1[Bold/Italic/Underline]
    C --> C2[Text Colors]
    C --> C3[Alignment]
    C --> C4[Line Height]
    
    D --> D1[AI Integration]
    D --> D2[Comments]
    D --> D3[Media/Tables]
    D --> D4[Collaboration]
    
    E --> E1[Export/Import]
    E --> E2[Search/Replace]
    E --> E3[Undo/Redo]
    E --> E4[Drag & Drop]
```

### 插件配置集合
- **classicEditorPlugins**: 基础富文本功能
- **commentEditorPlugins**: 协作和评论功能
- **documentEditorPlugins**: 包含 AI 的完整功能集
- **markdownEditorPlugins**: Markdown 专用功能

### 自定义插件开发
```typescript
// Example custom plugin configuration
const customEditor = useCreateEditor({
  plugins: [
    ...basicNodesPlugins,
    ...formattingPlugins,
    // Custom plugins can be added here
  ],
});
```

## UI 组件集成

### 设计系统架构

```mermaid
graph TB
    A[@gsnjs/design] --> B[shadcn/ui Components]
    A --> C[Custom Components]
    A --> D[Utility Functions]
    
    B --> B1[Button, Input, Dialog]
    B --> B2[Dropdown, Popover, Tooltip]
    B --> B3[Table, Card, Separator]
    B --> B4[Form Controls]
    
    C --> C1[Editor Container]
    C --> C2[Toolbar Components]
    C --> C3[Media Components]
    
    D --> D1[cn - Class utility]
    D --> D2[cva - Variant utility]
    D --> D3[Theme utilities]
```

### shadcn/ui 集成
设计包（`@gsnjs/design`）正确集成了 shadcn/ui 组件：

**配置信息**:
- 样式: "new-york" 变体
- 基础颜色: 灰色
- CSS 变量已启用
- Tailwind 配置: `tailwind.shadcnui.config.js`

**可用组件**（44 个 UI 组件）:
- 核心组件: Button, Input, Label, Dialog
- 数据展示: Table, Card, Badge, Avatar
- 反馈组件: Toast, Alert Dialog, Progress
- 导航组件: Tabs, Breadcrumb, Context Menu
- 布局组件: Sheet, Resizable, Separator

### 组件使用模式
```typescript
// Proper import from design system
import { Button, Dialog, Separator } from '@gsnjs/design';
import { cva, type VariantProps } from '@gsnjs/design';

// Usage in editor components
const toolbarVariants = cva(
  "flex items-center gap-1 p-2",
  {
    variants: {
      position: {
        top: "border-b",
        floating: "rounded-lg shadow-lg border"
      }
    }
  }
);
```

## Storybook 文档

### 故事配置
Storybook 为所有编辑器变体提供了全面的故事配置：

**可用故事**:
- `classic-editor.stories.tsx` - 经典编辑器示例
- `comment-editor.stories.tsx` - 评论编辑器场景  
- `document-editor.stories.tsx` - 文档编辑器功能
- `markdown-editor.stories.tsx` - Markdown 编辑器使用

**故事结构示例**:
```typescript
// 故事配置包括:
// - 默认使用方式
// - 无工具栏模式
// - 只读模式
// - 带初始内容
// - 紧凑变体
```

**Storybook 配置**:
- 框架: React + Vite
- 插件: Links, Essentials, Interactions, Docs
- 支持所有 GSN 包的别名
- PostCSS 集成 Tailwind
- 自动 TypeScript 文档生成

### 运行 Storybook
```bash
# Development mode
pnpm storybook:dev

# Build for deployment
pnpm storybook:build
```

## 数据流和状态管理

### 编辑器状态管理

```mermaid
sequenceDiagram
    participant U as User Input
    participant E as Editor Component
    participant P as Plate.js Core
    participant H as Hooks
    participant S as State

    U->>E: User types/formats text
    E->>P: Trigger editor operations
    P->>H: Update editor state
    H->>S: Persist state changes
    S->>E: Re-render with new state
    E->>U: Display updated content
```

### Hook 架构
- **useCreateEditor**: 使用插件初始化编辑器
- **useEditor**: 访问编辑器实例
- **useEditorState**: 管理编辑器状态
- **useEditorValue**: 受控组件模式
- **专用 hooks**: 格式化、撤销重做、搜索、协作

### 值管理模式
```typescript
// Controlled component pattern
function EditorWrapper() {
  const [value, setValue] = useState(initialValue);
  
  return (
    <ClassicEditor 
      value={value}
      onChange={setValue}
    />
  );
}
```

## 性能和优化

### 性能考虑
- **Tree-shaking**: 模块化插件系统允许仅导入所需功能
- **懒加载**: 复杂插件按需加载
- **虚拟滚动**: 支持大型文档
- **内存管理**: 正确清理编辑器实例

### 包大小优化
- **基于插件的架构**: 仅包含必需功能
- **分离块**: 不同编辑器类型可独立加载
- **外部依赖**: Plate.js 和 React 作为对等依赖

## 扩展点

### 自定义插件开发
```typescript
// 扩展插件接口
interface CustomPlugin {
  key: string;
  handlers: Record<string, any>;
  transforms: Record<string, any>;
  deserializers: Record<string, any>;
}
```

### 主题自定义
- **CSS 变量**: 通过 Tailwind CSS 变量实现完整主题化
- **组件变体**: 基于 cva 的变体系统
- **自定义样式**: 通过 className 属性覆盖默认样式

### API 扩展
- **自定义 hooks**: 通过额外 hooks 扩展功能
- **插件配置**: 创建自定义插件集
- **UI 自定义**: 覆盖工具栏和 UI 组件