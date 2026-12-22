import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../Button';
import { BloomProgress } from './BloomProgress';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Feedback/Bloom Progress',
  component: BloomProgress,
  tags: ['autodocs'],
  args: { label: 'Upload', value: 60 },
} satisfies Meta<typeof BloomProgress>;

export default meta;
type Story = StoryObj<typeof BloomProgress>;

function Demo({ locale }: { locale: StoryLocale }) {
  const t = makeT(locale);
  const [done, setDone] = useState(2);
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: '1rem' }}>
      <BloomProgress label={t('Profile', 'プロフィールの入力')} value={done} max={6} size="lg" />
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem' }}>
        <Button variant="outline" onClick={() => setDone(Math.max(0, done - 1))}>
          {t('One step back', '1つ戻す')}
        </Button>
        <Button onClick={() => setDone(Math.min(6, done + 1))}>
          {t('One step forward', '1つ進める')}
        </Button>
      </div>
    </div>
  );
}

export const Default: Story = {
  render: (_args, { globals }) => <Demo locale={globals.locale as StoryLocale} />,
};

export const Sizes: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem' }}>
        {(['sm', 'md', 'lg'] as const).map((size, i) => (
          <BloomProgress
            key={size}
            size={size}
            value={[30, 60, 100][i]}
            label={`${t('Upload', 'アップロード')} (${size})`}
          />
        ))}
      </div>
    );
  },
};
