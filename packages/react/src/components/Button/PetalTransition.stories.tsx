import { useState } from 'react';
import { flushSync } from 'react-dom';
import type { Meta, StoryObj } from '@storybook/react';
import { Heading } from '../Typography';
import { Button } from './Button';
import { petalTransition } from '../../utils/petalTransition';
import { makeT, type StoryLocale } from '../../storybook/i18n';

/**
 * `petalTransition(update)` blows petals across the window and changes the page
 * while they hide it. Use it for a rare big change, such as opening a result.
 */
const meta = {
  title: 'Feedback/Petal Transition',
  component: Button,
  tags: ['autodocs'],
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof Button>;

function Demo({ locale }: { locale: StoryLocale }) {
  const t = makeT(locale);
  const [night, setNight] = useState(false);
  return (
    <div
      data-theme={night ? 'dark' : 'light'}
      style={{
        display: 'grid',
        placeContent: 'center',
        justifyItems: 'center',
        gap: '1.5rem',
        minHeight: '80vh',
        padding: '1.5rem',
        textAlign: 'center',
        color: 'var(--lily-color-fg-default)',
        background: 'var(--lily-color-primary-subtle)',
      }}
    >
      <div aria-live="polite">
        <Heading level={2}>{night ? t('A lily garden at night', '夜の百合園') : t('A lily garden by day', '昼の百合園')}</Heading>
        <p>
          {night
            ? t('Open until 9 p.m., with lanterns.', '21時まで、灯りをともして開園しています。')
            : t('Open from 9 a.m.', '朝9時に開園します。')}
        </p>
      </div>
      <Button size="lg" onClick={() => petalTransition(() => flushSync(() => setNight(!night)))}>
        {night ? t('See the garden by day', '昼の様子を見る') : t('See the garden at night', '夜の様子を見る')}
      </Button>
    </div>
  );
}

export const Default: Story = {
  parameters: { layout: 'fullscreen' },
  render: (_args, { globals }) => <Demo locale={globals.locale as StoryLocale} />,
};
