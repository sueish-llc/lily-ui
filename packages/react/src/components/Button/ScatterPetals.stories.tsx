import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Text } from '../Typography';
import { Button } from './Button';
import { scatterPetals } from '../../utils/scatterPetals';
import { makeT, type StoryLocale } from '../../storybook/i18n';

/**
 * `scatterPetals(origin, { count })` throws lily petals from an element or a
 * point once. Use it for a rare good moment, such as a finished order.
 */
const meta = {
  title: 'Feedback/Scatter Petals',
  component: Button,
  tags: ['autodocs'],
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof Button>;

function Demo({ locale }: { locale: StoryLocale }) {
  const t = makeT(locale);
  const [sent, setSent] = useState(false);
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: '1rem', paddingBlockStart: '14rem' }}>
      <Button
        size="lg"
        onClick={(event) => {
          setSent(true);
          scatterPetals(event.currentTarget);
        }}
      >
        {t('Place the order', '注文を確定する')}
      </Button>
      <Text role="status">
        {sent ? t('Your order is placed. Thank you.', '注文を受け付けました。ありがとうございます。') : ''}
      </Text>
    </div>
  );
}

export const Default: Story = {
  render: (_args, { globals }) => <Demo locale={globals.locale as StoryLocale} />,
};
