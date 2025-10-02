# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Context & Mission

**GEMINI.js** - 高性能文档编辑组件库，专注于Canvas渲染的高性能组件开发，服务于需要大规模数据处理和编辑功能的开发者。

### 核心目标
- **高性能体验**：大规模数据表格渲染延迟＜100ms，文档编辑操作响应＜50ms
- **组件化架构**：基于Mono-repository的模块化设计，支持按需加载和扩展
- **开发者体验**：统一API接口、UI规范和图标系统，降低集成成本
- **体积极致优化**：图标按需合成sprite，打包体积缩减＞90%

### 核心业务流程
- **组件库集成** → **文档编辑**（Plate.js） → **表格交互**（Canvas渲染） → **图标管理**（统一SVG系统）

## Architecture Overview

GSN.js is a comprehensive editor ecosystem built on Plate.js with React and TypeScript. The project follows a monorepo structure managed by Turbo and pnpm workspaces.

### Core Architecture

- **Monorepo Structure**: Uses pnpm workspaces with packages for design system, editor components, and core utilities
- **Core Component Stack**:
  - **Core**: 基础组件、工具函数与逻辑支撑，接口稳定性、代码复用率＞80%
  - **Design**: 统一UI组件与图标系统，基于shadcn/ui，设计规范覆盖率100%
  - **Editor**: 文档编辑组件（基于Plate.js），支持10万字文档流畅编辑
  - **Bitable**: 多维表格，支持10万级单元格渲染，维度调整响应＜100ms
  - **Sheets**: 高性能在线表格，支持100万行×50列数据流畅滚动
  - **Engine-Render**: Canvas渲染引擎，虚拟滚动优化
- **高性能架构**:
  - Canvas渲染：解决大规模数据表格性能瓶颈
  - 虚拟滚动：仅渲染可视区域DOM节点
  - 按需加载：图标、组件支持按需引入
  - 防抖/节流：优化高频操作性能损耗

### Key Technologies

- **Frontend**: React 18.3.1, TypeScript 5.5.4, Tailwind CSS
- **Editor Core**: Plate.js 49.x, Slate.js 0.103.x
- **Canvas Rendering**: HTML5 Canvas with virtual scrolling
- **Build System**: Vite 5+, tsup, Turbo, vite-plugin-svg-icons
- **Testing**: Vitest, React Testing Library, Playwright
- **Styling**: Tailwind CSS + shadcn/ui, custom design tokens
- **图标系统**: SVG sprite合成，支持lucide/custom图标按需加载

### 性能指标要求
- **表格渲染**: 100万行×50列数据流畅滚动，渲染延迟＜100ms
- **文档编辑**: 10万字文档流畅编辑，操作响应＜50ms
- **多维表格**: 10万级单元格渲染，维度调整响应＜100ms
- **图标优化**: 按需打包，体积缩减率＞90%

## Development Commands

### Core Development
```bash
# Install dependencies
pnpm install

# Start development mode (all packages)
pnpm dev

# Build all packages
pnpm build

# Lint and type check
pnpm lint
pnpm lint:types

# Run tests
pnpm test
pnpm coverage

# Run E2E tests
pnpm test:e2e

# Icon management
pnpm run sync:icons          # 同步图标清单，按需合成sprite
```

### Package-Specific Commands
```bash
# Build specific package
pnpm --filter @gsnjs/editor build

# Watch mode for development
pnpm --filter @gsnjs/editor dev

# Type checking for specific package
pnpm --filter @gsnjs/design lint:types

# Run tests for specific package
pnpm --filter @gsnjs/design test

# Storybook for component development
pnpm storybook:dev           # 启动Storybook文档
pnpm storybook:build         # 构建Storybook文档
```

### Development Workflows

- **Storybook**: `pnpm storybook:dev` for component development
- **Design System**: Located in `packages/design/` with shared UI components
- **Editor Development**: Primary work happens in `packages/editor/`
- **Examples**: Demo applications in `examples/` directory

## Project Structure

```
gsn/
├── packages/
│   ├── core/              # 基础组件、工具函数与逻辑支撑，接口稳定性、代码复用率＞80%
│   ├── design/            # 统一UI组件与图标系统，基于shadcn/ui，设计规范覆盖率100%
│   ├── editor/            # 文档编辑组件（基于Plate.js），支持10万字文档流畅编辑
│   ├── bitable/           # 多维表格，支持10万级单元格渲染，维度调整响应＜100ms
│   ├── sheets/            # 高性能在线表格，支持100万行×50列数据流畅滚动
│   ├── engine-render/     # Canvas渲染引擎，虚拟滚动优化
│   └── ui/                # UI组件库，基于Canvas的图形可视化
├── icons/                 # 图标系统
│   ├── lucide/            # lucide图标库（脚本同步）
│   └── custom/            # 自定义SVG图标
├── examples/              # 演示应用
├── references/            # 外部参考实现
├── scripts/               # 构建和工具脚本
│   └── sync-icons.mjs     # 图标同步脚本
└── docs/                  # Storybook文档
```

## Important Files

- **项目规范**: `GEMINI.md` - 项目核心技术规范和行为准则
- **包管理**: `turbo.json`, `pnpm-workspace.yaml` - Monorepo配置
- **构建配置**: `tsup.config.ts` (editor), `vite.config.ts` (design) - 构建工具配置
- **图标配置**: `scripts/sync-icons.mjs` - 图标同步和sprite合成
- **开发规范**: `.taskmaster/` - Taskmaster任务管理系统
- **类型配置**: `tsconfig.base.json` - TypeScript共享配置

## Development Guidelines

### 1. 代码规范
- **命名约定**: 组件名PascalCase，文件/文件夹PascalCase，工具函数camelCase
- **组件设计**: 原子化拆分，基于shadcn/ui扩展，统一props接口
- **类型安全**: TypeScript严格模式，从`types/`目录导出类型

### 2. 图标使用规范
- **统一调用**: `<AppSvgIcon name="类型:名称" />`（如`lucide:home`、`custom:logo`）
- **图标管理**: 新增图标后运行`pnpm run sync:icons`同步清单
- **禁止行为**: 禁止直接引入SVG文件，必须通过统一接口调用

### 3. 性能优化规范
- **表格渲染**:
  - 大规模数据采用虚拟滚动（仅渲染可视区域）
  - Canvas绘制逻辑抽离为纯函数，减少重绘范围
- **文档编辑**:
  - 基于Plate.js的防抖/节流处理
  - 复杂内容（如图表）采用懒加载
- **构建优化**:
  - 生产环境开启Tree-shaking
  - 组件库输出ES模块格式，支持按需导入

### 4. 测试与文档规范
- **测试覆盖**: 核心组件单元测试覆盖率＞80%
- **Storybook文档**: 每个组件需提供功能描述、Props说明、交互示例
- **文档更新**: 组件变更时需同步更新Storybook文档

## Current Status & Next Steps

### 任务管理状态
- **Taskmaster系统**: 已初始化，包含10个任务的master标签
- **当前进度**: 第1个任务（仓库搭建）已完成
- **下一步**: 第2个任务 - 核心组件库实现

### 技术重构计划
- **Phase 1**: 合并4个独立编辑器包为统一的`@gsnjs/editor`
- **Phase 2**: 迁移Plate.js UI组件到设计系统
- **Phase 3**: 插件模块化和优化
- **目标**: 减少bundle大小30%，提高可维护性

### 性能基线
- **表格渲染**: 100万行×50列数据流畅滚动，渲染延迟＜100ms
- **文档编辑**: 10万字文档流畅编辑，操作响应＜50ms
- **图标优化**: 按需打包，体积缩减率＞90%
