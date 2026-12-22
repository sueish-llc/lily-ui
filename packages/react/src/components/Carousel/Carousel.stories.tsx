import type { Meta, StoryObj } from '@storybook/react';
import { Carousel } from './Carousel';

const meta = {
  title: 'Media/Carousel',
  component: Carousel,
  tags: ['autodocs'],
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof Carousel>;

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <Carousel
        label="Demo"
        slides={['primary', 'accent', 'info'].map((color) => (
          <div
            key={color}
            style={{
              height: 200,
              display: 'grid',
              placeItems: 'center',
              color: 'var(--lily-color-fg-default)',
              background: `var(--lily-color-${color}-subtle)`,
            }}
          >
            {color}
          </div>
        ))}
      />
    </div>
  ),
};
