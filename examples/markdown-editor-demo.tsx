import React, { useState } from 'react';
import { MarkdownEditor } from '@gsnjs/markdown-editor';
import type { MarkdownEditorProps } from '@gsnjs/markdown-editor';

const initialValue = `# Markdown Editor Demo

This is a **markdown editor** built with Plate.js and React.

## Features

- [x] GFM support
- [x] Code blocks with syntax highlighting
- [x] Math equations
- [x] Tables
- [x] Task lists
- [ ] More features coming soon

### Code Example

\`\`\`typescript
const greeting = (name: string) => {
  return \`Hello, \${name}!\`;
};

console.log(greeting('World'));
\`\`\`

### Math

Inline math: $E = mc^2$

Block math:
$$
\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}
$$

### Table

| Feature | Status |
|---------|--------|
| Markdown | ✅ |
| Preview | ✅ |
| Export | ✅ |

> This is a blockquote with some **bold** text.

---

Enjoy writing in Markdown! 🚀
`;

export default function MarkdownEditorDemo() {
  const [value, setValue] = useState(initialValue);
  const [mode, setMode] = useState<'edit' | 'preview' | 'split'>('split');
  const [isReadOnly, setIsReadOnly] = useState(false);

  const handleChange = (newValue: string) => {
    setValue(newValue);
    console.log('Content changed:', newValue);
  };

  const editorProps: MarkdownEditorProps = {
    value,
    onChange: handleChange,
    mode,
    readOnly: isReadOnly,
    autoFocus: true,
    config: {
      markdown: {
        gfm: true,
        math: true,
        codeBlock: true,
        table: true,
        taskList: true,
      },
      preview: {
        enabled: true,
        theme: 'github',
        syncScroll: true,
      },
      export: {
        formats: ['markdown', 'html', 'pdf'],
        filename: 'document',
      },
      ui: {
        toolbar: true,
        statusBar: true,
        lineNumbers: true,
        minimap: false,
      },
    },
    onModeChange: setMode,
    onSave: (content) => {
      console.log('Saving content:', content);
      // Here you would typically save to your backend
    },
    onExport: (format, content) => {
      console.log(`Exporting as ${format}:`, content);
    },
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-4">Markdown Editor Demo</h1>
          <div className="flex gap-4 mb-4">
            <div className="flex items-center gap-2">
              <label htmlFor="mode-select" className="text-sm font-medium">
                Mode:
              </label>
              <select
                id="mode-select"
                value={mode}
                onChange={(e) => setMode(e.target.value as any)}
                className="px-3 py-1 border rounded-md"
              >
                <option value="edit">Edit</option>
                <option value="preview">Preview</option>
                <option value="split">Split</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="readonly"
                checked={isReadOnly}
                onChange={(e) => setIsReadOnly(e.target.checked)}
                className="rounded"
              />
              <label htmlFor="readonly" className="text-sm font-medium">
                Read Only
              </label>
            </div>
          </div>
        </div>
        
        <div className="border rounded-lg overflow-hidden">
          <MarkdownEditor {...editorProps} />
        </div>
        
        <div className="mt-6 p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">Current Content Length:</h3>
          <p className="text-sm text-muted-foreground">
            {value.length} characters
          </p>
        </div>
      </div>
    </div>
  );
}