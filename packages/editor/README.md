# @gsnjs/editor - Unified Editor Library

A comprehensive, unified editor library built on Plate.js that provides everything from basic text editing to advanced document collaboration features.

## 🚀 Features

- **Unified Architecture**: Single package replacing 4 separate editor packages
- **Multiple Editor Types**: Classic, Comment, Document, and Markdown editors
- **Plugin System**: Modular, composable plugins for different use cases
- **Performance Optimized**: Virtual scrolling, lazy loading, and tree-shaking
- **TypeScript First**: Full TypeScript support with comprehensive type definitions
- **Backwards Compatible**: Seamless migration from legacy packages

## 📦 Installation

```bash
npm install @gsnjs/editor
# or
yarn add @gsnjs/editor
# or
pnpm add @gsnjs/editor
```

## 🎯 Quick Start

### Basic Usage

```tsx
import { BasicEditor } from '@gsnjs/editor';

function App() {
  return (
    <BasicEditor
      placeholder="Start typing..."
      onChange={(value) => console.log(value)}
    />
  );
}
```

### Rich Editor with Full Features

```tsx
import { RichEditor } from '@gsnjs/editor';

function App() {
  return (
    <RichEditor
      enableAI
      enableComments
      placeholder="Start typing your document..."
      onChange={(value) => console.log(value)}
    />
  );
}
```

### Custom Editor Configuration

```tsx
import { PlateEditor, useCreateEditor, classicEditorPlugins } from '@gsnjs/editor';

function CustomEditor() {
  const editor = useCreateEditor({
    plugins: classicEditorPlugins,
    initialValue: [
      {
        type: 'p',
        children: [{ text: 'Hello world!' }],
      },
    ],
  });

  return <PlateEditor editor={editor} />;
}
```

## 🏗️ Architecture

### Directory Structure

```
src/
├── components/          # Editor components
│   ├── classic/         # Classic editor
│   ├── comment/         # Comment editor
│   ├── document/        # Document editor
│   ├── markdown/        # Markdown editor
│   └── editor/          # Core editor utilities
├── templates/           # Pre-configured templates
├── registry/            # UI components from Plate
├── plugins/             # Plugin configurations
├── hooks/               # React hooks
├── types/               # TypeScript definitions
└── utils/               # Utility functions
```

### Plugin Categories

- **Basic Nodes**: Essential elements (paragraph, heading, list, etc.)
- **Formatting**: Text and block formatting
- **Advanced**: AI, comments, collaboration, media
- **Utility**: Export, import, search, etc.

## 🔧 Available Components

### Editor Components

- **BasicEditor**: Simple rich text editor
- **RichEditor**: Full-featured editor with AI and collaboration
- **ClassicEditor**: Legacy classic editor (backwards compatible)
- **CommentEditor**: Collaborative editor with comments
- **DocumentEditor**: Advanced document editor
- **MarkdownEditor**: Markdown-focused editor

### UI Components

- **Editor**: Base editor component
- **EditorContainer**: Editor wrapper with variants
- **Toolbar**: Toolbar with buttons and groups
- **ToolbarButton**: Individual toolbar buttons

### Hooks

- **useCreateEditor**: Create editor instance
- **useEditor**: Editor state management
- **useEditorValue**: Editor value management
- **useFormatting**: Formatting utilities
- **useUndoRedo**: Undo/redo functionality
- **useSearchReplace**: Search and replace
- **useCopyPaste**: Copy and paste handling
- **useDragDrop**: Drag and drop support
- **useCollaboration**: Real-time collaboration

## 📋 Plugin Configurations

### Pre-configured Plugin Sets

```tsx
// Basic rich text
classicEditorPlugins

// With comments and mentions
commentEditorPlugins

// Full features including AI
documentEditorPlugins

// Markdown support
markdownEditorPlugins

// Individual plugin categories
basicNodesPlugins
formattingPlugins
advancedPlugins
utilityPlugins
```

### Custom Plugin Configuration

```tsx
import { createPlateEditor } from '@gsnjs/editor';

const editor = createPlateEditor({
  plugins: [
    ...basicNodesPlugins,
    ...formattingPlugins,
    // Add your custom plugins
  ],
});
```

## 🔄 Migration Guide

### From Legacy Packages

If you're using the legacy separate packages, migration is straightforward:

#### Before (Legacy)
```tsx
// Old package structure
import { ClassicEditor } from '@gsnjs/classic-editor';
import { CommentEditor } from '@gsnjs/comment-editor';
```

#### After (Unified)
```tsx
// New unified package
import { ClassicEditor, CommentEditor } from '@gsnjs/editor';
```

### Backwards Compatibility

All legacy exports are maintained for seamless migration:

```tsx
// All these work identically
import { ClassicEditor } from '@gsnjs/editor';
// or
import { ClassicEditor } from '@gsnjs/editor/aliases';
```

## 🎯 Advanced Usage

### Custom Toolbar

```tsx
import { Toolbar, ToolbarButton, ToolbarGroup } from '@gsnjs/editor';

function CustomToolbar() {
  return (
    <Toolbar>
      <ToolbarGroup>
        <ToolbarButton tooltip="Bold">B</ToolbarButton>
        <ToolbarButton tooltip="Italic">I</ToolbarButton>
      </ToolbarGroup>
    </Toolbar>
  );
}
```

### Collaboration Setup

```tsx
import { useCollaboration, DocumentEditor } from '@gsnjs/editor';

function CollaborativeEditor() {
  const collaboration = useCollaboration({
    provider: 'yjs',
    roomId: 'document-1',
  });

  return <DocumentEditor collaboration={collaboration} />;
}
```

### Theme Customization

```tsx
import { cn } from '@gsnjs/editor';

// Custom styling
const customEditor = cn(
  'border-2 border-blue-500 rounded-lg',
  'focus:border-blue-700'
);
```

## 📚 API Reference

### PlateEditor Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `className` | `string` | - | CSS className |
| `initialValue` | `Value[]` | `[]` | Initial editor content |
| `plugins` | `Plugin[]` | `[]` | Editor plugins |
| `readOnly` | `boolean` | `false` | Read-only mode |
| `onChange` | `(value: Value[]) => void` | - | Change handler |

### BasicEditor Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `className` | `string` | - | CSS className |
| `placeholder` | `string` | `"Start typing..."` | Placeholder text |
| `onChange` | `(value: Value[]) => void` | - | Change handler |
| `readOnly` | `boolean` | `false` | Read-only mode |
| `value` | `Value[]` | `[]` | Controlled value |

### RichEditor Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `className` | `string` | - | CSS className |
| `placeholder` | `string` | `"Start typing..."` | Placeholder text |
| `onChange` | `(value: Value[]) => void` | - | Change handler |
| `readOnly` | `boolean` | `false` | Read-only mode |
| `value` | `Value[]` | `[]` | Controlled value |
| `enableAI` | `boolean` | `true` | Enable AI features |
| `enableComments` | `boolean` | `true` | Enable comments |

## 🧪 Development

```bash
# Install dependencies
pnpm install

# Build the package
pnpm build

# Run tests
pnpm test

# Start development server
pnpm dev

# Run Storybook
pnpm storybook:dev
```

## 📄 License

MIT License - see the [LICENSE](../LICENSE) file for details.

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](../CONTRIBUTING.md) for details.

## 🙏 Acknowledgments

Built on top of [Plate.js](https://platejs.org) - The foundation of our editor ecosystem.