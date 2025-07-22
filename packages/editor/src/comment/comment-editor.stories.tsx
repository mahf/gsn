import type { Meta, StoryObj } from '@storybook/react';
import { CommentEditor } from './comment-editor';

const meta: Meta<typeof CommentEditor> = {
  title: 'Editors/CommentEditor',
  component: CommentEditor,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: '评论编辑器，专为评论和回复设计的轻量级编辑器，支持提及和表情功能。',
      },
    },
  },
  argTypes: {
    showToolbar: {
      control: 'boolean',
      description: '是否显示工具栏',
    },
    enableMentions: {
      control: 'boolean',
      description: '是否启用提及功能',
    },
    enableEmoji: {
      control: 'boolean',
      description: '是否启用表情功能',
    },
    maxLength: {
      control: 'number',
      description: '最大字符数限制',
    },
    isReply: {
      control: 'boolean',
      description: '是否为回复模式',
    },
    placeholder: {
      control: 'text',
      description: '占位符文本',
    },
  },
};

export default meta;
type Story = StoryObj<typeof CommentEditor>;

export const Default: Story = {
  args: {
    placeholder: '写下你的评论...',
    showToolbar: true,
    enableMentions: true,
    enableEmoji: true,
    maxLength: 500,
    author: {
      id: '1',
      name: '张三',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face',
    },
  },
  render: (args) => (
    <div className="w-full max-w-2xl border rounded-lg p-4">
      <CommentEditor {...args} />
    </div>
  ),
};

export const ReplyMode: Story = {
  args: {
    placeholder: '写下你的回复...',
    showToolbar: true,
    enableMentions: true,
    enableEmoji: true,
    maxLength: 300,
    isReply: true,
    parentCommentId: 'comment-123',
    author: {
      id: '2',
      name: '李四',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face',
    },
  },
  render: (args) => (
    <div className="w-full max-w-2xl border rounded-lg p-4">
      <CommentEditor {...args} />
    </div>
  ),
};

export const MinimalMode: Story = {
  args: {
    placeholder: '快速评论...',
    showToolbar: false,
    enableMentions: false,
    enableEmoji: false,
    maxLength: 200,
  },
  render: (args) => (
    <div className="w-full max-w-2xl border rounded-lg p-4">
      <CommentEditor {...args} />
    </div>
  ),
};

export const WithoutAuthor: Story = {
  args: {
    placeholder: '匿名评论...',
    showToolbar: true,
    enableMentions: true,
    enableEmoji: true,
    maxLength: 500,
  },
  render: (args) => (
    <div className="w-full max-w-2xl border rounded-lg p-4">
      <CommentEditor {...args} />
    </div>
  ),
};

export const LongComment: Story = {
  args: {
    placeholder: '详细评论...',
    showToolbar: true,
    enableMentions: true,
    enableEmoji: true,
    maxLength: 2000,
    author: {
      id: '3',
      name: '王五',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=32&h=32&fit=crop&crop=face',
    },
    initialValue: [
      {
        type: 'p',
        children: [
          { text: '这是一个很好的想法！我认为我们可以从以下几个方面来考虑：' },
        ],
      },
      {
        type: 'ul',
        children: [
          {
            type: 'li',
            children: [{ text: '首先，需要考虑用户体验的一致性' }],
          },
          {
            type: 'li',
            children: [{ text: '其次，要确保性能不会受到影响' }],
          },
          {
            type: 'li',
            children: [{ text: '最后，需要考虑维护成本' }],
          },
        ],
      },
      {
        type: 'p',
        children: [
          { text: '总的来说，这个提议值得进一步讨论。' },
        ],
      },
    ],
  },
  render: (args) => (
    <div className="w-full max-w-2xl border rounded-lg p-4">
      <CommentEditor {...args} />
    </div>
  ),
};