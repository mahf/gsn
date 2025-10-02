import type { Meta, StoryObj } from '@storybook/react';
import React, { useState } from 'react';
import { ClassicEditor } from './classic-editor';

const meta: Meta<typeof ClassicEditor> = {
  title: 'Editor/ClassicEditor - Enhanced',
  component: ClassicEditor,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
# ClassicEditor 经典富文本编辑器

ClassicEditor 是一个功能丰富的富文本编辑器，基于 Plate.js 构建，提供传统的富文本编辑体验。

## 主要特性

- 🎨 **丰富的格式化选项** - 支持粗体、斜体、下划线等文本格式
- 🔧 **灵活的工具栏配置** - 可选择顶部固定、浮动或隐藏工具栏
- 📱 **响应式设计** - 适配不同屏幕尺寸
- ⚡ **高性能** - 基于现代 React 技术栈
- 🎯 **易于集成** - 简单的 API 设计

## Props 说明

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| \`placeholder\` | string | 'Start typing...' | 占位符文本 |
| \`readOnly\` | boolean | false | 是否只读模式 |
| \`showToolbar\` | boolean | true | 是否显示工具栏 |
| \`toolbarPosition\` | 'top' \\| 'floating' \\| 'none' | 'top' | 工具栏位置 |
| \`variant\` | 'default' \\| 'minimal' \\| 'full' | 'default' | 编辑器样式变体 |
| \`autoFocus\` | boolean | false | 是否自动聚焦 |
| \`value\` | any[] | undefined | 编辑器内容 |
| \`onChange\` | (value: any[]) => void | undefined | 内容变化回调 |
        `,
      },
    },
  },
  argTypes: {
    placeholder: {
      control: 'text',
      description: '占位符文本',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'Start typing...' },
      },
    },
    readOnly: {
      control: 'boolean',
      description: '是否只读模式',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    showToolbar: {
      control: 'boolean',
      description: '是否显示工具栏',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'true' },
      },
    },
    toolbarPosition: {
      control: 'select',
      options: ['top', 'floating', 'none'],
      description: '工具栏位置',
      table: {
        type: { summary: "'top' | 'floating' | 'none'" },
        defaultValue: { summary: 'top' },
      },
    },
    variant: {
      control: 'select',
      options: ['default', 'minimal', 'full'],
      description: '编辑器样式变体',
      table: {
        type: { summary: "'default' | 'minimal' | 'full'" },
        defaultValue: { summary: 'default' },
      },
    },
    autoFocus: {
      control: 'boolean',
      description: '是否自动聚焦',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ClassicEditor>;

// 基础示例
export const Default: Story = {
  args: {
    placeholder: '开始输入您的内容...',
    showToolbar: true,
    variant: 'default',
  },
  render: (args) => (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">📝 默认配置</h3>
        <p className="text-blue-600 text-sm">
          这是 ClassicEditor 的默认配置，包含完整的工具栏和标准样式。
        </p>
      </div>
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <ClassicEditor {...args} />
      </div>
    </div>
  ),
};

// 不同变体示例
export const Variants: Story = {
  render: () => (
    <div className="space-y-8">
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">🎨 样式变体对比</h3>
        <p className="text-gray-600 text-sm">
          ClassicEditor 提供三种不同的样式变体，适应不同的设计需求。
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-2">
          <h4 className="font-medium text-gray-700">Default 默认样式</h4>
          <div className="h-[300px]">
            <ClassicEditor
              placeholder="默认样式编辑器"
              variant="default"
              showToolbar={true}
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <h4 className="font-medium text-gray-700">Minimal 简约样式</h4>
          <div className="h-[300px]">
            <ClassicEditor
              placeholder="简约样式编辑器"
              variant="minimal"
              showToolbar={true}
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <h4 className="font-medium text-gray-700">Full 完整样式</h4>
          <div className="h-[300px]">
            <ClassicEditor
              placeholder="完整样式编辑器"
              variant="full"
              showToolbar={true}
            />
          </div>
        </div>
      </div>
    </div>
  ),
};

// 工具栏位置示例
export const ToolbarPositions: Story = {
  render: () => (
    <div className="space-y-8">
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-purple-800 mb-2">🔧 工具栏位置配置</h3>
        <p className="text-purple-600 text-sm">
          支持顶部固定、浮动和隐藏三种工具栏模式。
        </p>
      </div>
      
      <div className="space-y-6">
        <div className="space-y-2">
          <h4 className="font-medium text-gray-700">顶部工具栏 (Top Toolbar)</h4>
          <div className="h-[250px] border border-gray-200 rounded-lg overflow-hidden">
            <ClassicEditor
              placeholder="顶部工具栏编辑器"
              toolbarPosition="top"
              showToolbar={true}
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <h4 className="font-medium text-gray-700">浮动工具栏 (Floating Toolbar)</h4>
          <p className="text-sm text-gray-500">选中文本时会显示浮动工具栏</p>
          <div className="h-[250px] border border-gray-200 rounded-lg overflow-hidden">
            <ClassicEditor
              placeholder="浮动工具栏编辑器 - 选中文本查看浮动工具栏"
              toolbarPosition="floating"
              showToolbar={true}
              showFloatingToolbar={true}
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <h4 className="font-medium text-gray-700">无工具栏 (No Toolbar)</h4>
          <div className="h-[200px] border border-gray-200 rounded-lg overflow-hidden">
            <ClassicEditor
              placeholder="无工具栏编辑器 - 纯文本输入"
              toolbarPosition="none"
              showToolbar={false}
            />
          </div>
        </div>
      </div>
    </div>
  ),
};

// 预设内容示例
export const WithInitialContent: Story = {
  args: {
    value: [
      {
        type: 'h1',
        children: [{ text: '🚀 欢迎使用 ClassicEditor' }],
      },
      {
        type: 'p',
        children: [
          { text: '这是一个功能强大的富文本编辑器，支持多种格式化选项：' },
        ],
      },
      {
        type: 'ul',
        children: [
          {
            type: 'li',
            children: [
              { text: '文本格式化：' },
              { text: '粗体', bold: true },
              { text: '、' },
              { text: '斜体', italic: true },
              { text: '、' },
              { text: '下划线', underline: true },
            ],
          },
          {
            type: 'li',
            children: [{ text: '多级标题和段落' }],
          },
          {
            type: 'li',
            children: [{ text: '有序和无序列表' }],
          },
          {
            type: 'li',
            children: [{ text: '链接和表格支持' }],
          },
        ],
      },
      {
        type: 'h2',
        children: [{ text: '💡 使用提示' }],
      },
      {
        type: 'p',
        children: [
          { text: '您可以通过工具栏或快捷键来格式化文本。试试选中文本并使用 ' },
          { text: 'Ctrl+B', code: true },
          { text: ' 来加粗，或使用 ' },
          { text: 'Ctrl+I', code: true },
          { text: ' 来倾斜。' },
        ],
      },
      {
        type: 'blockquote',
        children: [
          { text: '这是一个引用块示例。您可以用它来突出显示重要信息或引用其他来源的内容。' },
        ],
      },
    ],
  },
  render: (args) => (
    <div className="space-y-4">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-green-800 mb-2">📄 预设内容示例</h3>
        <p className="text-green-600 text-sm">
          编辑器可以预设丰富的初始内容，包括标题、列表、格式化文本等。
        </p>
      </div>
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <ClassicEditor {...args} />
      </div>
    </div>
  ),
};

// 只读模式示例
export const ReadOnlyMode: Story = {
  args: {
    readOnly: true,
    value: [
      {
        type: 'h2',
        children: [{ text: '📖 只读模式演示' }],
      },
      {
        type: 'p',
        children: [
          { text: '这是一个只读模式的编辑器。内容无法编辑，但可以正常显示所有格式化效果。' },
        ],
      },
      {
        type: 'p',
        children: [
          { text: '支持显示：' },
          { text: '粗体文本', bold: true },
          { text: '、' },
          { text: '斜体文本', italic: true },
          { text: '、' },
          { text: '下划线文本', underline: true },
          { text: '和' },
          { text: '代码文本', code: true },
          { text: '。' },
        ],
      },
    ],
  },
  render: (args) => (
    <div className="space-y-4">
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-orange-800 mb-2">🔒 只读模式</h3>
        <p className="text-orange-600 text-sm">
          只读模式下，用户无法编辑内容，但可以正常查看和复制文本。
        </p>
      </div>
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <ClassicEditor {...args} />
      </div>
    </div>
  ),
};

// 交互式示例
export const Interactive: Story = {
  render: () => {
    const [content, setContent] = useState([
      {
        type: 'p',
        children: [{ text: '这是一个交互式示例，您可以编辑内容并查看实时变化。' }],
      },
    ]);
    
    const [isReadOnly, setIsReadOnly] = useState(false);
    const [showToolbar, setShowToolbar] = useState(true);
    const [variant, setVariant] = useState<'default' | 'minimal' | 'full'>('default');

    return (
      <div className="space-y-6">
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-indigo-800 mb-2">⚡ 交互式演示</h3>
          <p className="text-indigo-600 text-sm">
            使用下面的控件来实时调整编辑器的配置和行为。
          </p>
        </div>
        
        {/* 控制面板 */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-gray-700 mb-3">控制面板</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={isReadOnly}
                onChange={(e) => setIsReadOnly(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm">只读模式</span>
            </label>
            
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={showToolbar}
                onChange={(e) => setShowToolbar(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm">显示工具栏</span>
            </label>
            
            <div className="flex items-center space-x-2">
              <span className="text-sm">样式：</span>
              <select
                value={variant}
                onChange={(e) => setVariant(e.target.value as any)}
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                <option value="default">默认</option>
                <option value="minimal">简约</option>
                <option value="full">完整</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* 编辑器 */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <ClassicEditor
            value={content}
            onChange={setContent}
            readOnly={isReadOnly}
            showToolbar={showToolbar}
            variant={variant}
            placeholder="开始输入内容..."
          />
        </div>
        
        {/* 内容预览 */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-gray-700 mb-2">内容 JSON 预览：</h4>
          <pre className="text-xs bg-white border border-gray-200 rounded p-2 overflow-auto max-h-32">
            {JSON.stringify(content, null, 2)}
          </pre>
        </div>
      </div>
    );
  },
};

// 响应式示例
export const Responsive: Story = {
  render: () => (
    <div className="space-y-8">
      <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-teal-800 mb-2">📱 响应式设计</h3>
        <p className="text-teal-600 text-sm">
          ClassicEditor 在不同屏幕尺寸下都能提供良好的用户体验。
        </p>
      </div>
      
      <div className="space-y-6">
        <div className="space-y-2">
          <h4 className="font-medium text-gray-700">桌面端 (100% 宽度)</h4>
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <ClassicEditor
              placeholder="桌面端编辑器"
              showToolbar={true}
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <h4 className="font-medium text-gray-700">平板端 (768px 宽度)</h4>
          <div className="max-w-3xl border border-gray-200 rounded-lg overflow-hidden">
            <ClassicEditor
              placeholder="平板端编辑器"
              showToolbar={true}
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <h4 className="font-medium text-gray-700">移动端 (375px 宽度)</h4>
          <div className="max-w-sm border border-gray-200 rounded-lg overflow-hidden">
            <ClassicEditor
              placeholder="移动端编辑器"
              showToolbar={true}
            />
          </div>
        </div>
      </div>
    </div>
  ),
};