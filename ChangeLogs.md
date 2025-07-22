# 变更日志 (ChangeLogs)

## 2024-12-19 - 编辑器组件重构与迁移

### 变更概述
完成了编辑器组件的重大重构，将原有的 components 目录下的编辑器组件迁移到根目录，创建了四种专门化的编辑器组件（Classic、Document、Markdown、Comment），并添加了完整的 Storybook 文档。

### 具体变更内容

#### 1. 新增文件

**工具栏组件：**
- `packages/editor/src/registry/ui/toolbar.tsx` - 基于 Radix UI 的工具栏组件库

**经典编辑器组件：**
- `packages/editor/src/classic/index.ts` - 经典编辑器导出文件
- `packages/editor/src/classic/classic-editor.tsx` - 经典编辑器主组件
- `packages/editor/src/classic/classic-toolbar.tsx` - 经典编辑器工具栏
- `packages/editor/src/classic/classic-plugins.ts` - 经典编辑器插件系统
- `packages/editor/src/classic/classic-editor.stories.tsx` - Storybook 文档

**文档编辑器组件：**
- `packages/editor/src/document/index.ts` - 文档编辑器导出文件
- `packages/editor/src/document/document-editor.tsx` - 文档编辑器主组件
- `packages/editor/src/document/document-toolbar.tsx` - 文档编辑器工具栏
- `packages/editor/src/document/document-sidebar.tsx` - 文档编辑器侧边栏和大纲
- `packages/editor/src/document/document-plugins.ts` - 文档编辑器插件系统
- `packages/editor/src/document/document-editor.stories.tsx` - Storybook 文档

**Markdown编辑器组件：**
- `packages/editor/src/markdown/index.ts` - Markdown编辑器导出文件
- `packages/editor/src/markdown/markdown-editor.tsx` - Markdown编辑器主组件
- `packages/editor/src/markdown/markdown-toolbar.tsx` - Markdown编辑器工具栏
- `packages/editor/src/markdown/markdown-plugins.ts` - Markdown编辑器插件系统
- `packages/editor/src/markdown/markdown-editor.stories.tsx` - Storybook 文档

**评论编辑器组件：**
- `packages/editor/src/comment/index.ts` - 评论编辑器导出文件
- `packages/editor/src/comment/comment-editor.tsx` - 评论编辑器主组件
- `packages/editor/src/comment/comment-toolbar.tsx` - 评论编辑器工具栏
- `packages/editor/src/comment/comment-plugins.ts` - 评论编辑器插件系统
- `packages/editor/src/comment/comment-editor.stories.tsx` - Storybook 文档

#### 2. 修改文件

**主入口文件更新：**
- `packages/editor/src/index.ts` - 添加了新编辑器组件的导出

### 技术架构变更

#### 1. 组件架构重构
- **模块化设计**：每种编辑器类型独立成包，包含主组件、工具栏、插件和文档
- **统一接口**：所有编辑器组件基于通用 Editor 组件构建，保持 API 一致性
- **专门化功能**：每种编辑器针对特定使用场景优化

#### 2. 工具栏组件系统
基于 Radix UI 构建的完整工具栏组件库：
- `Toolbar` - 基础工具栏容器
- `ToolbarButton` - 工具栏按钮（支持多种变体和尺寸）
- `ToolbarGroup` - 工具栏分组
- `ToolbarSeparator` - 分隔符
- `ToolbarSplitButton` - 分割按钮
- `withTooltip` - 高阶组件，为任意组件添加 Tooltip

#### 3. 编辑器组件特性

**ClassicEditor（经典编辑器）**：
- 传统富文本编辑器体验
- 完整的格式化工具栏
- 支持 22 个核心插件
- 适用于一般文档编辑场景

**DocumentEditor（文档编辑器）**：
- 专为长文档设计
- 支持侧边栏、大纲、评论功能
- 协作功能预留接口
- 文档元数据管理

**MarkdownEditor（Markdown编辑器）**：
- 专为 Markdown 编写优化
- 支持实时预览
- 语法高亮
- 轻量化设计

**CommentEditor（评论编辑器）**：
- 轻量级评论和回复功能
- 支持提及（@）和表情
- 字符数限制
- 作者信息显示

#### 4. Storybook 文档系统
为每个编辑器组件创建了完整的 Storybook 文档：
- 多种使用场景示例
- 交互式参数控制
- 响应式布局演示
- 功能特性说明

### 依赖关系

#### 核心依赖
- `@radix-ui/react-toolbar` - 工具栏基础组件
- `class-variance-authority` - 样式变体管理
- `@platejs/react` - 编辑器核心
- 各种 Plate.js 插件包

#### 组件间依赖
- 所有专门化编辑器依赖通用 Editor 组件
- 工具栏组件基于 registry/ui/toolbar 构建
- 统一的插件系统和类型定义

### 迁移指南

#### API 变更
```tsx
// 新的导入方式
import { ClassicEditor } from '@gsn/editor';
import { DocumentEditor } from '@gsn/editor';
import { MarkdownEditor } from '@gsn/editor';
import { CommentEditor } from '@gsn/editor';

// 工具栏组件
import { Toolbar, ToolbarButton, ToolbarGroup } from '@gsn/editor';
```

#### 组件使用
```tsx
// 经典编辑器
<ClassicEditor 
  placeholder="开始编写..."
  showToolbar={true}
  additionalPlugins={[]}
/>

// 文档编辑器
<DocumentEditor 
  title="我的文档"
  showSidebar={true}
  enableCollaboration={true}
/>
```

### 性能优化

1. **按需加载**：每种编辑器只加载必需的插件
2. **组件复用**：通用组件和工具栏组件可跨编辑器复用
3. **内存优化**：使用 React.useMemo 优化插件和工具栏创建
4. **渲染优化**：条件渲染减少不必要的组件挂载

### 后续计划

1. **功能完善**：
   - 完善各编辑器的插件系统实现
   - 添加更多工具栏组件和功能
   - 实现协作功能的具体逻辑

2. **测试覆盖**：
   - 为所有新组件添加单元测试
   - 集成测试覆盖组件间交互
   - E2E 测试验证用户场景

3. **文档完善**：
   - 完善 Storybook 文档
   - 添加使用指南和最佳实践
   - API 文档自动生成

4. **性能监控**：
   - 建立性能基准测试
   - 监控大文档编辑性能
   - 优化渲染和交互响应时间

### 影响范围

- **正面影响**：
  - 提供了四种专门化的编辑器组件
  - 统一的工具栏组件系统
  - 完整的 Storybook 文档
  - 更好的代码组织和可维护性
  - 支持不同使用场景的优化

- **注意事项**：
  - 需要更新现有项目的导入路径
  - 插件系统需要进一步完善实现
  - 需要测试组件间的兼容性

### 变更原因

1. **场景专门化**：不同编辑场景需要不同的功能集合和优化
2. **代码组织**：将组件从 components 目录迁移到根目录，提高可发现性
3. **开发体验**：提供完整的 Storybook 文档，改善开发者体验
4. **可维护性**：模块化设计便于独立开发和维护
5. **扩展性**：为未来添加新的编辑器类型提供了良好的架构基础

---

**变更人员**: AI Assistant  
**审核状态**: 待审核  
**相关Issue**: 编辑器组件重构与专门化  
**测试状态**: 待测试

## 2024-12-19 - 创建统一编辑器库 (unified-editor)

### 变更概述
创建了新的统一编辑器库 `@gsnjs/unified-editor`，整合了现有的四个编辑器子库的功能，提供统一的API和可复用的UI组件。

### 具体变更内容

#### 1. 新增文件

**统一编辑器库核心文件：**
- `packages/editor/unified-editor/package.json` - 库配置文件
- `packages/editor/unified-editor/vite.config.ts` - Vite构建配置
- `packages/editor/unified-editor/tsconfig.json` - TypeScript配置
- `packages/editor/unified-editor/README.md` - 使用文档
- `packages/editor/unified-editor/src/index.ts` - 主入口文件
- `packages/editor/unified-editor/src/types/index.ts` - 类型定义
- `packages/editor/unified-editor/src/lib/editor-plugins.ts` - 插件集合
- `packages/editor/unified-editor/src/components/editors.tsx` - 编辑器组件

**Design库新增UI组件：**
- `packages/design/src/components/ui/fixed-toolbar.tsx` - 固定工具栏组件
- `packages/design/src/components/ui/floating-toolbar.tsx` - 浮动工具栏组件
- `packages/design/src/components/ui/index.ts` - UI组件导出文件

#### 2. 修改文件

**根目录配置更新：**
- `package.json` - 在workspaces中添加了 `packages/editor/unified-editor`

**Design库组件更新：**
- `packages/design/src/components/ui/editor.tsx` - 更新了编辑器组件，与references/plate保持一致
- `packages/design/src/components/ui/toolbar.tsx` - 更新了工具栏组件，添加新的尺寸变体
- `packages/design/src/components/index.ts` - 添加了新UI组件的导出

### 技术架构变更

#### 1. 统一插件系统
创建了模块化的插件系统，包含以下插件集合：
- `BasicEditorKit` - 基础编辑功能
- `ClassicEditorKit` - 经典编辑器功能
- `CommentEditorKit` - 评论编辑器功能
- `DocumentEditorKit` - 文档编辑器功能
- `MarkdownEditorKit` - Markdown编辑器功能
- `FullEditorKit` - 完整功能集合

#### 2. 编辑器组件统一
提供了五种预配置的编辑器组件：
- `BasicEditor` - 基础编辑器
- `ClassicEditor` - 经典编辑器（带工具栏）
- `CommentEditor` - 评论编辑器
- `DocumentEditor` - 文档编辑器（全功能）
- `MarkdownEditor` - Markdown编辑器

#### 3. UI组件增强
从references/plate迁移了更完整的UI组件：
- 增强了`Editor`和`EditorContainer`组件
- 添加了`FixedToolbar`和`FloatingToolbar`组件
- 更新了工具栏组件的变体和样式

### 依赖关系

#### 新增依赖
统一编辑器库依赖以下包：
- `@gsnjs/design` - UI组件库
- 多个`@platejs`插件包（AI、对齐、自动格式化等）
- `platejs/react` - Plate.js核心

#### 构建配置
- 使用Vite进行构建
- 输出ES和UMD格式
- 支持TypeScript类型声明
- 外部化React和React-DOM依赖

### 迁移指南

#### 从现有编辑器库迁移
现有的编辑器库用户可以通过简单的导入路径更改来迁移：

```tsx
// 之前
import { ClassicEditor } from '@gsnjs/classic-editor';

// 现在
import { ClassicEditor } from '@gsnjs/unified-editor';
```

#### API兼容性
- 保持了现有编辑器组件的API兼容性
- 新增了统一的类型定义
- 提供了更灵活的插件配置选项

### 后续计划

1. **测试覆盖** - 为新的统一编辑器库添加完整的单元测试
2. **文档完善** - 在Storybook中添加组件文档和交互示例
3. **性能优化** - 优化插件加载和组件渲染性能
4. **逐步迁移** - 计划逐步将现有项目迁移到统一编辑器库
5. **功能扩展** - 根据用户反馈添加新的编辑器功能和插件

### 影响范围

- **正面影响**：
  - 统一了编辑器API，降低了学习成本
  - 提高了代码复用率
  - 简化了依赖管理
  - 增强了UI组件的一致性

- **注意事项**：
  - 需要更新构建流程以包含新的库
  - 现有项目迁移需要测试兼容性
  - 需要更新相关文档和示例

### 变更原因

1. **代码重复问题** - 现有的四个编辑器库存在大量重复代码
2. **维护成本高** - 分散的库增加了维护和更新的复杂性
3. **API不一致** - 不同编辑器库的API存在差异
4. **依赖管理复杂** - 多个库的依赖关系管理复杂
5. **用户体验** - 统一的API能提供更好的开发者体验

---

**变更人员**: AI Assistant  
**审核状态**: 待审核  
**相关Issue**: 编辑器库重构计划  
**测试状态**: 待测试