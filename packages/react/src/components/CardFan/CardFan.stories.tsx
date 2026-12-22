import type { Meta, StoryObj } from '@storybook/react';
import { Card } from '../Card';
import { Heading, Text } from '../Typography';
import { CardFan } from './CardFan';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Data Display/Card Fan',
  component: CardFan,
  tags: ['autodocs'],
} satisfies Meta<typeof CardFan>;

export default meta;
type Story = StoryObj<typeof CardFan>;

const PETAL = 'M50 50C40 38 34 24 50 3C66 24 60 38 50 50Z';

/** A plain lily, so the cards have a picture without loading an image. */
function Lily({ color, background }: { color: string; background: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" style={{ display: 'block', background }}>
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path
          key={angle}
          d={PETAL}
          fill={color}
          stroke={background}
          transform={`rotate(${angle} 50 50) translate(10 10) scale(0.8)`}
        />
      ))}
    </svg>
  );
}

export const Default: Story = {
  render: (args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    const lilies = [
      {
        name: t('Sasayuri', 'ササユリ'),
        text: t('A pale pink lily of the Japanese hills.', '日本の山に咲く、淡い桃色の百合です。'),
        color: 'var(--lily-color-primary-400)',
        background: 'var(--lily-color-primary-100)',
      },
      {
        name: t('Yamayuri', 'ヤマユリ'),
        text: t('White petals with a yellow band.', '白い花びらに、黄色い筋が入ります。'),
        color: 'var(--lily-color-neutral-0)',
        background: 'var(--lily-color-warning-300)',
      },
      {
        name: t('Teppoyuri', 'テッポウユリ'),
        text: t('A long white trumpet.', 'ラッパの形をした、細長い白い花です。'),
        color: 'var(--lily-color-neutral-0)',
        background: 'var(--lily-color-info-300)',
      },
      {
        name: t('Kanokoyuri', 'カノコユリ'),
        text: t('Petals that curl far back.', '花びらが強く反り返ります。'),
        color: 'var(--lily-color-accent-500)',
        background: 'var(--lily-color-accent-100)',
      },
    ];
    return (
      <CardFan
        {...args}
        label={t('Kinds of lilies', '百合の種類')}
        previousLabel={t('Previous card', '前のカード')}
        nextLabel={t('Next card', '次のカード')}
      >
        {lilies.map(({ name, text, color, background }) => (
          <div key={name}>
            <Lily color={color} background={background} />
            <Card.Body>
              <Heading level={3}>{name}</Heading>
              <Text>{text}</Text>
            </Card.Body>
          </div>
        ))}
      </CardFan>
    );
  },
};
