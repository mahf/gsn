import type { Meta, StoryObj } from '@storybook/react';

const Welcome = () => (
  <div className="max-w-4xl mx-auto p-8">
    <h1 className="text-4xl font-bold mb-4">Welcome to GSN.js Storybook</h1>
    <p className="text-lg text-gray-600 mb-6">
      A comprehensive editor ecosystem built with Plate.js and React
    </p>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="border rounded-lg p-6">
        <h2 className="text-2xl font-semibold mb-2">Editor Components</h2>
        <ul className="space-y-2 text-gray-700">
          <li>• Classic Editor - Traditional rich text editing</li>
          <li>• Document Editor - Full-featured document editing</li>
          <li>• Markdown Editor - Real-time markdown editing</li>
          <li>• Comment Editor - Lightweight comment editing</li>
        </ul>
      </div>
      
      <div className="border rounded-lg p-6">
        <h2 className="text-2xl font-semibold mb-2">Features</h2>
        <ul className="space-y-2 text-gray-700">
          <li>• High performance with virtual scrolling</li>
          <li>• Canvas-based rendering for large datasets</li>
          <li>• Unified component architecture</li>
          <li>• Extensive plugin system</li>
        </ul>
      </div>
    </div>
  </div>
);

const meta: Meta = {
  title: 'Welcome',
  component: Welcome,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<typeof Welcome>;

export const Default: Story = {
  name: 'Welcome to GSN.js',
};