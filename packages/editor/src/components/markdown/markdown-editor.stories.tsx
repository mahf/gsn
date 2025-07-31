import type { Meta, StoryObj } from '@storybook/react';
import { MarkdownEditor } from './markdown-editor';

const meta: Meta<typeof MarkdownEditor> = {
  title: 'Editors/MarkdownEditor',
  component: MarkdownEditor,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Markdown编辑器，专为Markdown编写优化，支持实时预览和语法高亮。',
      },
    },
  },
  argTypes: {
    showToolbar: {
      control: 'boolean',
      description: '是否显示工具栏',
    },
    showPreview: {
      control: 'boolean',
      description: '是否显示预览模式',
    },
    livePreview: {
      control: 'boolean',
      description: '是否启用实时预览',
    },
    placeholder: {
      control: 'text',
      description: '占位符文本',
    },
  },
};

export default meta;
type Story = StoryObj<typeof MarkdownEditor>;

export const Default: Story = {
  args: {
    placeholder: '# 开始编写 Markdown...',
    showToolbar: true,
    showPreview: false,
    livePreview: false,
  },
  render: (args) => (
    <div className="h-96 w-full border">
      <MarkdownEditor {...args} />
    </div>
  ),
};

export const WithPreview: Story = {
  args: {
    placeholder: '# 开始编写 Markdown...',
    showToolbar: true,
    showPreview: true,
    livePreview: true,
  },
  render: (args) => (
    <div className="h-96 w-full border">
      <MarkdownEditor {...args} />
    </div>
  ),
};

export const WithInitialContent: Story = {
  args: {
    showToolbar: true,
    showPreview: false,
    initialValue: [
      {
        type: 'h1',
        children: [{ text: 'Markdown 示例' }],
      },
      {
        type: 'p',
        children: [
          { text: '这是一个 ' },
          { text: 'Markdown', bold: true },
          { text: ' 编辑器示例。' },
        ],
      },
      {
        type: 'h2',
        children: [{ text: '功能特性' }],
      },
      {
        type: 'ul',
        children: [
          {
            type: 'li',
            children: [{ text: '支持标准 Markdown 语法' }],
          },
          {
            type: 'li',
            children: [{ text: '实时预览功能' }],
          },
          {
            type: 'li',
            children: [{ text: '语法高亮显示' }],
          },
        ],
      },
      {
        type: 'h2',
        children: [{ text: '代码示例' }],
      },
      {
        type: 'code_block',
        children: [{ text: 'const hello = "Hello, Markdown!";\nconsole.log(hello);' }],
      },
    ],
  },
  render: (args) => (
    <div className="h-96 w-full border">
      <MarkdownEditor {...args} />
    </div>
  ),
};

export const MinimalMode: Story = {
  args: {
    placeholder: '简洁的 Markdown 编辑器...',
    showToolbar: false,
    showPreview: false,
  },
  render: (args) => (
    <div className="h-96 w-full border">
      <MarkdownEditor {...args} />
    </div>
  ),
};