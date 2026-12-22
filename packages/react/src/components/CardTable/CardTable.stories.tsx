import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Card } from '../Card';
import { Heading, Text } from '../Typography';
import { CardTable } from './CardTable';
import { FlipCard } from '../FlipCard';
import { Flower } from '../../storybook/Flower';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Data Display/Card Table',
  component: CardTable,
  tags: ['autodocs'],
} satisfies Meta<typeof CardTable>;

export default meta;
type Story = StoryObj<typeof CardTable>;

function flowersIn(locale: StoryLocale) {
  const t = makeT(locale);
  return [
    [t('Lily', '百合'), t('Dignity', '威厳'), 'primary-400', 'primary-100', 6],
    [t('Cherry', '桜'), t('Beauty of heart', '精神の美'), 'primary-200', 'info-300', 5],
    [t('Violet', 'すみれ'), t('Modesty', '謙虚'), 'accent-500', 'accent-100', 5],
    [t('Daisy', 'ひなぎく'), t('Hope', '希望'), 'neutral-0', 'success-300', 12],
    [t('Clematis', 'クレマチス'), t("Traveler's joy", '旅人の喜び'), 'accent-300', 'accent-700', 8],
    [t('Sunflower', 'ひまわり'), t('Admiration', 'あこがれ'), 'warning-300', 'info-600', 14],
  ] as const;
}

function Demo({ locale }: { locale: StoryLocale }) {
  const t = makeT(locale);
  const flowers = flowersIn(locale);
  const [picked, setPicked] = useState<number | null>(null);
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

/** Every card has a back. The shuffle picks one and turns it over. */
function FlippableDemo({ locale }: { locale: StoryLocale }) {
  const t = makeT(locale);
  const flowers = flowersIn(locale);
  const [open, setOpen] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <CardTable
        label={t('Flower fortune cards', '花占いのカード')}
        shuffleLabel={t('Shuffle', 'カードを切る')}
        tidyLabel={t('Line up', '並べる')}
        onShuffle={(index) => {
          setPicked(index);
          setOpen([index]);
        }}
      >
        {flowers.map(([name, meaning, color, background, petals], index) => (
          <FlipCard
            key={name}
            style={{ '--lily-flip-card-front': 'var(--lily-color-primary-700)' } as CSSProperties}
            flipLabel={t(`Flip card ${index + 1}`, `${index + 1}枚目のカードを裏返す`)}
            flipped={open.includes(index)}
            onFlippedChange={(flipped) =>
              setOpen((now) => (flipped ? [...now, index] : now.filter((i) => i !== index)))
            }
            back={
              <>
                <Flower
                  color={`var(--lily-color-${color})`}
                  background={`var(--lily-color-${background})`}
                  petals={petals}
                />
                <Card.Body>
                  <Heading level={3}>{name}</Heading>
                  <Text>{meaning}</Text>
                </Card.Body>
              </>
            }
          >
            <div style={{ display: 'grid', alignContent: 'center', height: '100%' }}>
              <Flower
                color="var(--lily-color-primary-300)"
                background="var(--lily-color-primary-700)"
                petals={6}
              />
            </div>
          </FlipCard>
        ))}
      </CardTable>
      <Text role="status">
        {picked === null
          ? t('Click a card to turn it over.', 'カードを押すと裏返ります。')
          : t(
              `Your flower is ${flowers[picked]![0]}: ${flowers[picked]![1]}.`,
              `あなたの花は「${flowers[picked]![0]}」。花言葉は「${flowers[picked]![1]}」です。`,
            )}
      </Text>
    </div>
  );
}

export const Flippable: Story = {
  render: (_args, { globals }) => <FlippableDemo locale={globals.locale as StoryLocale} />,
};
