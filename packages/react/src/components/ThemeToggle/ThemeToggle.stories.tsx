import type { Meta, StoryObj } from '@storybook/react';
import { ThemeProvider } from '../../providers/ThemeProvider';
import { ThemeToggle } from './ThemeToggle';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Actions/Theme Toggle',
  component: ThemeToggle,
  tags: ['autodocs'],
} satisfies Meta<typeof ThemeToggle>;

export default meta;
type Story = StoryObj<typeof ThemeToggle>;

export const Default: Story = {
  render: (args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <ThemeProvider defaultMode={globals.theme === 'dark' ? 'dark' : 'light'} enablePersistence={false}>
        <ThemeToggle {...args} label={t('Dark theme', 'ダークテーマ')} />
      </ThemeProvider>
    );
  },
};

export const Sizes: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <ThemeProvider defaultMode={globals.theme === 'dark' ? 'dark' : 'light'} enablePersistence={false}>
        <div className="lily-hstack lily-gap-3">
          {(['sm', 'md', 'lg'] as const).map((size) => (
            <ThemeToggle key={size} size={size} label={`${t('Dark theme', 'ダークテーマ')} (${size})`} />
          ))}
        </div>
      </ThemeProvider>
    );
  },
};
