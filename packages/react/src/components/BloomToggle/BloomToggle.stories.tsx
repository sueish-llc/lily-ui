import type { Meta, StoryObj } from '@storybook/react';
import { BloomToggle } from './BloomToggle';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Actions/Bloom Toggle',
  component: BloomToggle,
  tags: ['autodocs'],
} satisfies Meta<typeof BloomToggle>;

export default meta;
type Story = StoryObj<typeof BloomToggle>;

export const Default: Story = {
  render: (args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return <BloomToggle {...args} label={t('Favorite', 'お気に入り')} />;
  },
};

export const WithText: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return <BloomToggle defaultPressed>{t('Favorite', 'お気に入り')}</BloomToggle>;
  },
};

export const Sizes: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <div className="lily-hstack lily-gap-3">
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <BloomToggle key={size} size={size} label={`${t('Favorite', 'お気に入り')} (${size})`} />
        ))}
      </div>
    );
  },
};

export const Disabled: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return <BloomToggle disabled>{t('Favorite', 'お気に入り')}</BloomToggle>;
  },
};
