# GSN.js - Advanced Editor Ecosystem

A comprehensive, modular editor ecosystem built with [Plate.js](https://platejs.org) and React, providing everything from basic text editing to advanced document collaboration features.

## 📦 Packages

### Core Packages

- **[@gsnjs/design](./packages/design)** - Shared UI components and design system
- **[@gsnjs/classic-editor](./packages/editor/classic-editor)** - Basic rich text editor
- **[@gsnjs/comment-editor](./packages/editor/comment-editor)** - Collaborative editor with comments and suggestions
- **[@gsnjs/document-editor](./packages/editor/document-editor)** - Advanced document editor with media, AI, and export features

## 🚀 Quick Start

### Installation

```bash
# Install dependencies
npm install

# Build all packages
npm run build

# Start development
npm run dev
```

### Usage

#### Classic Editor

```tsx
import { ClassicEditor } from '@gsnjs/classic-editor';

function App() {
  return (
    <ClassicEditor
      placeholder="Start typing..."
      onChange={(value) => console.log(value)}
    />
  );
}
```

#### Comment Editor

```tsx
import { CommentEditor } from '@gsnjs/comment-editor';

function App() {
  const currentUser = { id: '1', name: 'John Doe', avatar: '/avatar.jpg' };
  
  return (
    <CommentEditor
      currentUser={currentUser}
      onCommentAdd={(comment) => console.log('New comment:', comment)}
      onSuggestionAdd={(suggestion) => console.log('New suggestion:', suggestion)}
    />
  );
}
```

#### Document Editor

```tsx
import { DocumentEditor } from '@gsnjs/document-editor';

function App() {
  const aiConfig = {
    enabled: true,
    apiKey: process.env.OPENAI_API_KEY,
    model: 'gpt-3.5-turbo',
  };
  
  return (
    <DocumentEditor
      aiConfig={aiConfig}
      enableMedia={true}
      enableEquations={true}
      enableToc={true}
      onExport={(format, data) => console.log('Export:', format, data)}
    />
  );
}
```

## 🏗️ Architecture

### Modular Design

The GSN.js ecosystem follows a modular architecture where each editor builds upon the previous one:

```
┌─────────────────────┐
│  Document Editor    │  ← Advanced features (AI, Media, Export)
├─────────────────────┤
│  Comment Editor     │  ← Collaboration features
├─────────────────────┤
│  Classic Editor     │  ← Basic rich text editing
├─────────────────────┤
│  Design System      │  ← Shared UI components
└─────────────────────┘
```

### Plugin System

Each editor is built using Plate.js plugins, making them highly customizable and extensible:

- **Classic Editor**: Basic blocks, marks, lists, tables, code blocks
- **Comment Editor**: Adds comments, suggestions, mentions, emojis
- **Document Editor**: Adds media, equations, TOC, AI assistance, export/import

## 🎨 Features

### Classic Editor
- ✅ Rich text formatting (bold, italic, underline, etc.)
- ✅ Headings and paragraphs
- ✅ Lists (ordered and unordered)
- ✅ Tables with resizing
- ✅ Code blocks with syntax highlighting
- ✅ Links and blockquotes
- ✅ Keyboard shortcuts
- ✅ Auto-formatting

### Comment Editor
- ✅ All Classic Editor features
- ✅ Comments with threading
- ✅ Suggestions and track changes
- ✅ @mentions with user search
- ✅ Emoji picker and reactions
- ✅ Real-time collaboration
- ✅ User presence indicators

### Document Editor
- ✅ All Comment Editor features
- ✅ Image, video, and file uploads
- ✅ Mathematical equations (LaTeX)
- ✅ Table of contents generation
- ✅ AI-powered writing assistance
- ✅ Export to PDF, DOCX, HTML, Markdown
- ✅ Import from various formats
- ✅ Document metadata management

## 🛠️ Development

### Prerequisites

- Node.js >= 18.0.0
- npm >= 8.0.0

### Setup

```bash
# Clone the repository
git clone https://github.com/gsnjs/gsn.git
cd gsn

# Install dependencies
npm install

# Build all packages
npm run build

# Start development mode
npm run dev
```

### Scripts

- `npm run build` - Build all packages
- `npm run dev` - Start development mode
- `npm run lint` - Lint all packages
- `npm run test` - Run tests
- `npm run type-check` - Type check all packages
- `npm run clean` - Clean build artifacts
- `npm run format` - Format code with Prettier

## 📚 Documentation

- [Design System](./packages/design/README.md)
- [Classic Editor](./packages/editor/classic-editor/README.md)
- [Comment Editor](./packages/editor/comment-editor/README.md)
- [Document Editor](./packages/editor/document-editor/README.md)

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](./CONTRIBUTING.md) for details.

## 📄 License

MIT License - see the [LICENSE](./LICENSE) file for details.

## 🙏 Acknowledgments

- [Plate.js](https://platejs.org) - The foundation of our editor ecosystem
- [React](https://reactjs.org) - The UI library
- [TypeScript](https://typescriptlang.org) - Type safety and developer experience

---

Built with ❤️ by the GSN.js team