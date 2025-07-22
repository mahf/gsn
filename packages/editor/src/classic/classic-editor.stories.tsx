import type { Meta, StoryObj } from '@storybook/react';
import { ClassicEditor } from './classic-editor';

const meta: Meta<typeof ClassicEditor> = {
  title: 'Editors/ClassicEditor',
  component: ClassicEditor,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: '经典富文本编辑器，提供传统的富文本编辑体验，包含常用的格式化功能。',
      },
    },
  },
  argTypes: {
    showToolbar: {
      control: 'boolean',
      description: '是否显示工具栏',
    },
    placeholder: {
      control: 'text',
      description: '占位符文本',
    },
    readOnly: {
      control: 'boolean',
      description: '是否只读',
    },
  },
};

export default meta;
type Story = StoryObj<typeof ClassicEditor>;

export const Default: Story = {
  args: {
    placeholder: '开始输入内容...',
    showToolbar: true,
  },
  render: (args) => (
    <div className="h-[600px] w-full border border-gray-200 rounded-lg">
      <ClassicEditor {...args} />
    </div>
  ),
};

export const WithoutToolbar: Story = {
  args: {
    placeholder: '无工具栏的编辑器',
    showToolbar: false,
  },
  render: (args) => (
    <div className="h-[400px] w-full border border-gray-200 rounded-lg p-4">
      <ClassicEditor {...args} />
    </div>
  ),
};

export const ReadOnly: Story = {
  args: {
    readOnly: true,
    initialValue: [
      {
        type: 'p',
        children: [
          { text: '这是一个只读的经典编辑器示例。' },
          { text: '粗体文本', bold: true },
          { text: '和' },
          { text: '斜体文本', italic: true },
          { text: '。' },
        ],
      },
      {
        type: 'h1',
        children: [{ text: '标题示例' }],
      },
      {
        type: 'ul',
        children: [
          {
            type: 'li',
            children: [{ text: '列表项 1' }],
          },
          {
            type: 'li',
            children: [{ text: '列表项 2' }],
          },
        ],
      },
    ],
  },
  render: (args) => (
    <div className="h-[400px] w-full border border-gray-200 rounded-lg">
      <ClassicEditor {...args} />
    </div>
  ),
};

export const WithInitialContent: Story = {
  args: {
    placeholder: '编辑器已有初始内容',
    initialValue: [
      {
        type: 'h1',
        children: [{ text: '欢迎使用经典编辑器' }],
      },
      {
        type: 'p',
        children: [
          { text: '这是一个功能丰富的富文本编辑器，支持：' },
        ],
      },
      {
        type: 'ul',
        children: [
          {
            type: 'li',
            children: [{ text: '文本格式化（粗体、斜体、下划线）' }],
          },
          {
            type: 'li',
            children: [{ text: '标题和段落' }],
          },
          {
            type: 'li',
            children: [{ text: '有序和无序列表' }],
          },
          {
            type: 'li',
            children: [{ text: '链接和表格' }],
          },
        ],
      },
      {
        type: 'p',
        children: [
          { text: '开始编辑以体验更多功能！' },
        ],
      },
    ],
  },
  render: (args) => (
    <div className="h-[600px] w-full border border-gray-200 rounded-lg">
      <ClassicEditor {...args} />
    </div>
  ),
};

export const Compact: Story = {
  args: {
    placeholder: '紧凑模式编辑器',
    showToolbar: true,
  },
  render: (args) => (
    <div className="h-[300px] w-full max-w-md border border-gray-200 rounded-lg">
      <ClassicEditor {...args} />
    </div>
  ),
};