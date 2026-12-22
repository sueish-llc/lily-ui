import type { Meta, StoryObj } from '@storybook/react';
import { Heading, Text } from '../Typography';
import { PetalCover } from './PetalCover';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Disclosure/Petal Cover',
  component: PetalCover,
  tags: ['autodocs'],
} satisfies Meta<typeof PetalCover>;

export default meta;
type Story = StoryObj<typeof PetalCover>;

export const Default: Story = {
  args: { children: null },
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <div style={{ display: 'grid', gap: '1rem', maxWidth: '32rem', marginInline: 'auto' }}>
        <Text>
          {t(
            'A coupon is hidden under the petals. Sweep them away with a finger or the pointer.',
            '花びらの下にクーポンが隠れています。指やカーソルで払ってみてください。',
          )}
        </Text>
        <PetalCover
          revealLabel={t('Blow the petals away', '花びらを吹き飛ばす')}
          coverLabel={t('Cover with petals', '花びらで隠す')}
        >
          <div style={{ textAlign: 'center' }}>
            <Heading level={2}>{t('10% off your next order', '次回のお買い物が10%オフ')}</Heading>
            <Text>{t('Code: LILY10', 'クーポンコード：LILY10')}</Text>
          </div>
        </PetalCover>
      </div>
    );
  },
};
