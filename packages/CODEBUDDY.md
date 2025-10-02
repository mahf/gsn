# GSN.js Monorepo - CodeBuddy Development Guide

## Repository Structure

This is a TypeScript monorepo containing the GSN.js ecosystem - a comprehensive graph visualization and rich text editing library suite. The packages are organized as follows:

### Core Packages

- **`@gsnjs/core`** - Core utilities and infrastructure (lodash, nanoid, clsx, zod, date-fns)
- **`@gsnjs/graph`** - Graph visualization components and utilities (migrated from core)
- **`@gsnjs/editor`** - Unified rich text editor library built on Plate.js
- **`@gsnjs/design`** - UI component library with shadcn/ui components and Tailwind CSS
- **`@gsnjs/icons`** - Icon library with SVG components

### Package Dependencies

- `@gsnjs/editor` depends on `@gsnjs/design`
- `@gsnjs/graph` depends on `@gsnjs/design` (peer dependency)
- `@gsnjs/design` depends on `@gsnjs/icons`
- All packages use workspace protocol (`workspace:*`) for internal dependencies

## Development Commands

### Individual Package Commands

Each package supports these npm scripts:

```bash
# Build packages
cd packages/core && npm run build
cd packages/editor && npm run build  
cd packages/graph && npm run build
cd packages/design && npm run build
cd packages/icons && npm run build

# Development mode (watch)
cd packages/core && npm run dev
cd packages/editor && npm run dev
cd packages/graph && npm run dev
cd packages/design && npm run dev
cd packages/icons && npm run dev

# Type checking
cd packages/core && npm run typecheck
cd packages/editor && npm run typecheck
cd packages/graph && npm run lint:types
cd packages/design && npm run typecheck
cd packages/icons && npm run typecheck

# Linting
cd packages/core && npm run lint
cd packages/design && npm run lint
cd packages/icons && npm run lint

# Testing
cd packages/core && npm run test
cd packages/graph && npm run test

# Clean build artifacts
cd packages/core && npm run clean
cd packages/editor && npm run clean
cd packages/design && npm run clean
cd packages/icons && npm run clean
```

### Build Tools by Package

- **core, icons**: Vite + TypeScript
- **editor**: tsup (TypeScript bundler)
- **graph**: TypeScript + Vite
- **design**: TypeScript + microbundle, includes Storybook

## Architecture Overview

### Graph System Architecture

The graph system has been refactored with `@gsnjs/graph` now containing all graph-related functionality:

- **GraphModel** (`graph/src/models/GraphModel.ts`): Core data model managing nodes, relations, and data sources with indexing and change notifications
- **GraphViewer**: Main visualization component for displaying graphs
- **GraphEditor**: Advanced editing capabilities with toolbar and controls
- **GraphExplorer**: Multi-mode graph browsing (overview, focus, path, neighborhood)
- **Layout Engine**: Handles graph layout algorithms (force, circular, hierarchical, grid)
- **Performance System**: Virtualization, LOD (Level of Detail), and batching for large datasets

### Editor System Architecture

The editor system is a unified library built on Plate.js:

- **Plugin Architecture**: Modular plugin system with pre-configured sets (basic, formatting, advanced, utility)
- **Editor Variants**: ClassicEditor, CommentEditor, DocumentEditor, MarkdownEditor
- **Component Structure**: `src/components/` organized by editor type
- **Hook System**: React hooks for editor state, formatting, collaboration, etc.
- **Backwards Compatibility**: Maintains compatibility with legacy separate editor packages

### Design System Architecture

The design system provides the UI foundation:

- **shadcn/ui Integration**: Modern React components with Radix UI primitives
- **Tailwind CSS**: Utility-first styling with custom configuration
- **Component Categories**: Base components, icons, form elements, data display
- **Theme System**: Light/dark theme support with CSS variables
- **Storybook**: Component documentation and development environment

## Key Development Patterns

### Package Development Workflow

1. **Make changes** in the appropriate package directory
2. **Build the package** using `npm run build` in the package directory
3. **Type check** using `npm run typecheck` or `npm run lint:types`
4. **Test changes** using `npm run test` (where available)
5. **Clean when needed** using `npm run clean`

### Cross-Package Dependencies

- Use `workspace:*` protocol for internal dependencies in package.json
- Build dependent packages in order: icons → design → core/graph/editor
- The design package serves as the UI foundation for graph and editor packages

### Testing Strategy

- **core**: Vitest for unit testing
- **graph**: Vitest with coverage support
- **design**: Storybook for component testing
- **editor, icons**: Currently no test setup

### Graph Data Migration

Graph-related functionality has been migrated from `@gsnjs/core` to `@gsnjs/graph`:

```typescript
// Old (deprecated)
import { GraphModel, GraphLayoutEngine } from '@gsnjs/core';

// New (current)
import { GraphModel, GraphLayoutEngine } from '@gsnjs/graph';
```

### Editor Plugin Configuration

The editor uses pre-configured plugin sets:

```typescript
import { 
  classicEditorPlugins,
  commentEditorPlugins, 
  documentEditorPlugins,
  markdownEditorPlugins 
} from '@gsnjs/editor';
```

## Performance Considerations

### Graph Performance

- Enable virtualization for large datasets (>1000 nodes)
- Use LOD (Level of Detail) for complex visualizations
- Implement batching for rendering operations
- Monitor memory usage with performance hooks

### Editor Performance

- Use React.memo for editor components
- Implement proper plugin loading strategies
- Optimize large document handling

## Technology Stack

- **TypeScript 5.4+**: Primary language
- **React 18**: UI framework
- **Vite**: Build tool (core, graph, icons)
- **tsup**: TypeScript bundler (editor)
- **Plate.js 49.x**: Rich text editor foundation
- **Radix UI**: Primitive components
- **Tailwind CSS**: Styling framework
- **Vitest**: Testing framework
- **Storybook**: Component development (design package)

## File Organization

```
packages/
├── core/src/
│   ├── data-query/     # Data querying utilities
│   ├── EventBus/       # Event system
│   └── index.ts        # Core exports and configurations
├── editor/src/
│   ├── components/     # Editor components by type
│   ├── hooks/          # React hooks
│   ├── plugins/        # Plugin configurations  
│   ├── types/          # TypeScript definitions
│   └── utils/          # Utility functions
├── graph/src/
│   ├── components/     # Graph visualization components
│   ├── hooks/          # Graph-specific hooks
│   ├── layout/         # Layout algorithms
│   ├── models/         # Data models (GraphModel)
│   ├── styles/         # CSS styles
│   └── utils/          # Graph utilities
├── design/src/
│   ├── base/           # Base components
│   ├── icons/          # Icon components
│   ├── shadcn/         # shadcn/ui components
│   └── _stories/       # Storybook stories
└── icons/src/
    └── icons/          # SVG icon definitions
```