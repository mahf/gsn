import type { Meta, StoryObj } from '@storybook/react';

const TestComponent = () => {
  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>🎉 Storybook 配置成功！</h2>
      <p>这是一个测试组件，证明 Storybook 可以正常工作。</p>
    </div>
  );
};

const meta: Meta<typeof TestComponent> = {
  title: 'Test/TestComponent',
  component: TestComponent,
  parameters: {
    layout: 'centered',
  },
};

export default meta;
type Story = StoryObj<typeof TestComponent>;

export const Default: Story = {};