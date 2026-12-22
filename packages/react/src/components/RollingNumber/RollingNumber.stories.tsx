import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button } from '../Button';
import { RollingNumber } from './RollingNumber';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Data Display/Rolling Number',
  component: RollingNumber,
  tags: ['autodocs'],
} satisfies Meta<typeof RollingNumber>;

export default meta;
type Story = StoryObj<typeof RollingNumber>;

const PRICE = 480;

export const Default: Story = {
  render: function Total(_args, { globals }) {
    const t = makeT(globals.locale as StoryLocale);
    const [count, setCount] = useState(3);
    return (
      <div className="lily-vstack lily-gap-4">
        <div aria-live="polite" style={{ fontSize: 'var(--lily-text-5xl)', fontWeight: 700 }}>
          <RollingNumber
            value={count * PRICE}
            locale={t('en-US', 'ja-JP')}
            format={{ style: 'currency', currency: 'JPY' }}
          />
        </div>
        <div className="lily-hstack lily-gap-2">
          <Button variant="outline" onClick={() => setCount(Math.max(1, count - 1))}>
            {t('Remove 1', '1個減らす')}
          </Button>
          <Button variant="outline" onClick={() => setCount(count + 1)}>
            {t('Add 1', '1個増やす')}
          </Button>
          <Button variant="outline" onClick={() => setCount(count + 10)}>
            {t('Add 10', '10個増やす')}
          </Button>
        </div>
      </div>
    );
  },
};

export const Formats: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    const locale = t('en-US', 'ja-JP');
    return (
      <div className="lily-vstack lily-gap-2" style={{ fontSize: 'var(--lily-text-2xl)' }}>
        <RollingNumber value={1284500} locale={locale} />
        <RollingNumber value={0.982} locale={locale} format={{ style: 'percent', minimumFractionDigits: 1 }} />
        <RollingNumber value={-12.5} locale={locale} format={{ style: 'unit', unit: 'celsius' }} />
      </div>
    );
  },
};
