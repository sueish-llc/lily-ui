import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Card } from '../Card';
import { Heading, Text } from '../Typography';
import { CardTable } from './CardTable';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Data Display/Card Table',
  component: CardTable,
  tags: ['autodocs'],
} satisfies Meta<typeof CardTable>;

export default meta;
type Story = StoryObj<typeof CardTable>;

const PETAL = 'M50 50C40 38 34 24 50 3C66 24 60 38 50 50Z';

/** A plain flower, so the cards have a picture without loading an image. */
function Flower({ color, background, petals }: { color: string; background: string; petals: number }) {
  return (
    <svg viewBox="0 0 100 80" aria-hidden="true" style={{ display: 'block', background }}>
      {Array.from({ length: petals }, (_, i) => (
        <path
          key={i}
          d={PETAL}
          fill={color}
          stroke={background}
          transform={`translate(12 2) scale(0.76) rotate(${(360 / petals) * i} 50 50)`}
        />
      ))}
    </svg>
  );
}

function Demo({ locale }: { locale: StoryLocale }) {
  const t = makeT(locale);
  const [picked, setPicked] = useState<number | null>(null);
  const flowers = [
    [t('Lily', '百合'), t('Dignity', '威厳'), 'primary-400', 'primary-100', 6],
    [t('Cherry', '桜'), t('Beauty of heart', '精神の美'), 'primary-200', 'info-300', 5],
    [t('Violet', 'すみれ'), t('Modesty', '謙虚'), 'accent-500', 'accent-100', 5],
    [t('Daisy', 'ひなぎく'), t('Hope', '希望'), 'neutral-0', 'success-300', 12],
    [t('Clematis', 'クレマチス'), t("Traveler's joy", '旅人の喜び'), 'accent-300', 'accent-700', 8],
    [t('Sunflower', 'ひまわり'), t('Admiration', 'あこがれ'), 'warning-300', 'info-600', 14],
  ] as const;
  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <CardTable
        label={t('Flower cards', '花のカード')}
        shuffleLabel={t('Shuffle', 'カードを切る')}
        tidyLabel={t('Line up', '並べる')}
        onShuffle={setPicked}
      >
        {flowers.map(([name, meaning, color, background, petals]) => (
          <div key={name}>
            <Flower
              color={`var(--lily-color-${color})`}
              background={`var(--lily-color-${background})`}
              petals={petals}
            />
            <Card.Body>
              <Heading level={3}>{name}</Heading>
              <Text>{meaning}</Text>
            </Card.Body>
          </div>
        ))}
      </CardTable>
      <Text role="status">
        {picked === null
          ? t('Pick up a card and throw it.', 'カードをつかんで、投げてみてください。')
          : t(`Picked: ${flowers[picked]![0]}`, `選ばれたカードは「${flowers[picked]![0]}」です。`)}
      </Text>
    </div>
  );
}

export const Default: Story = {
  render: (_args, { globals }) => <Demo locale={globals.locale as StoryLocale} />,
};
