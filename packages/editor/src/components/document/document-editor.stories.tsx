import type { Meta, StoryObj } from '@storybook/react';
import { DocumentEditor } from './document-editor';

const meta: Meta<typeof DocumentEditor> = {
  title: 'Editors/DocumentEditor',
  component: DocumentEditor,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: '文档编辑器，专为长文档编辑设计的全功能编辑器，支持大纲、评论和协作功能。',
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: '文档标题',
    },
    showToolbar: {
      control: 'boolean',
      description: '是否显示工具栏',
    },
    showSidebar: {
      control: 'boolean',
      description: '是否显示侧边栏',
    },
    showOutline: {
      control: 'boolean',
      description: '是否显示大纲',
    },
    enableCollaboration: {
      control: 'boolean',
      description: '是否启用协作功能',
    },
    enableComments: {
      control: 'boolean',
      description: '是否启用评论功能',
    },
    enableSuggestions: {
      control: 'boolean',
      description: '是否启用建议功能',
    },
  },
};

export default meta;
type Story = StoryObj<typeof DocumentEditor>;

export const Default: Story = {
  args: {
    title: '我的文档',
    placeholder: '开始编写你的文档...',
    showToolbar: true,
    showSidebar: true,
    showOutline: true,
    metadata: {
      author: '张三',
      updatedAt: new Date(),
      version: '1.0.0',
    },
  },
  render: (args) => (
    <div className="h-screen w-full">
      <DocumentEditor {...args} />
    </div>
  ),
};

export const WithCollaboration: Story = {
  args: {
    title: '协作文档',
    placeholder: '开始协作编辑...',
    showToolbar: true,
    showSidebar: true,
    enableCollaboration: true,
    enableComments: true,
    enableSuggestions: true,
    metadata: {
      author: '团队',
      updatedAt: new Date(),
      version: '2.1.0',
    },
  },
  render: (args) => (
    <div className="h-screen w-full">
      <DocumentEditor {...args} />
    </div>
  ),
};

export const MinimalMode: Story = {
  args: {
    title: '简洁模式',
    placeholder: '专注写作...',
    showToolbar: false,
    showSidebar: false,
    showOutline: false,
  },
  render: (args) => (
    <div className="h-screen w-full">
      <DocumentEditor {...args} />
    </div>
  ),
};

export const WithInitialContent: Story = {
  args: {
    title: '技术文档',
    showToolbar: true,
    showSidebar: true,
    showOutline: true,
    metadata: {
      author: '技术团队',
      updatedAt: new Date(),
      version: '1.2.0',
      tags: ['技术', '文档', 'API'],
    },
    initialValue: [
      {
        type: 'h1',
        children: [{ text: 'API 文档' }],
      },
      {
        type: 'h2',
        children: [{ text: '概述' }],
      },
      {
        type: 'p',
        children: [
          { text: '本文档描述了我们的 RESTful API 接口规范和使用方法。' },
        ],
      },
      {
        type: 'h2',
        children: [{ text: '认证' }],
      },
      {
        type: 'p',
        children: [
          { text: '所有 API 请求都需要在请求头中包含有效的 API 密钥：' },
        ],
      },
      {
        type: 'code_block',
        children: [{ text: 'Authorization: Bearer YOUR_API_KEY' }],
      },
    ],
  },
  render: (args) => (
    <div className="h-screen w-full">
      <DocumentEditor {...args} />
    </div>
  ),
};