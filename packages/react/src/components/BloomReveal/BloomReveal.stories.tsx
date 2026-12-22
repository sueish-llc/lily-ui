import type { Meta, StoryObj } from '@storybook/react';
import { Text } from '../Typography';
import { Flower } from '../../storybook/Flower';
import { BloomReveal } from './BloomReveal';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Layout/Bloom Reveal',
  component: BloomReveal,
  tags: ['autodocs'],
} satisfies Meta<typeof BloomReveal>;

export default meta;
type Story = StoryObj<typeof BloomReveal>;

const COLORS = [
  ['primary-400', 'primary-100', 6],
  ['neutral-0', 'info-600', 8],
  ['warning-300', 'success-700', 5],
  ['accent-300', 'accent-700', 6],
  ['primary-200', 'primary-700', 12],
  ['accent-500', 'accent-100', 8],
] as const;

export const Default: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <Text>
          {t('Scroll down. Each picture opens when you reach it.', '下へスクロールすると、画面に入った絵から順に花の形にひらきます。')}
        </Text>
        <div
          style={{
            display: 'grid',
            gap: '1rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 14rem), 1fr))',
          }}
        >
          {[...COLORS, ...COLORS].map(([color, background, petals], i) => (
            <BloomReveal key={i} style={{ overflow: 'hidden', borderRadius: 'var(--lily-radius-xl)' }}>
              <Flower
                color={`var(--lily-color-${color})`}
                background={`var(--lily-color-${background})`}
                petals={petals}
              />
            </BloomReveal>
          ))}
        </div>
      </div>
    );
  },
};
