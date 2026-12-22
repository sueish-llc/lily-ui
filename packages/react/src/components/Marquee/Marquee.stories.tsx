import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../Button';
import { Card } from '../Card';
import { Text } from '../Typography';
import { Marquee } from './Marquee';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Data Display/Marquee',
  component: Marquee,
  tags: ['autodocs'],
} satisfies Meta<typeof Marquee>;

export default meta;
type Story = StoryObj<typeof Marquee>;


export const Default: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    const reviews = [
      [t('It arrived in bud and opened over a week.', 'つぼみで届いて、1週間かけて咲きました。'), t('Tokyo', '東京都')],
      [t('My mother was delighted.', '母がとても喜んでくれました。'), t('Osaka', '大阪府')],
      [t('The scent filled the hallway.', '玄関が百合の香りでいっぱいです。'), t('Fukuoka', '福岡県')],
      [t('Easy to change the delivery day.', '届く日を変えられて助かりました。'), t('Miyagi', '宮城県')],
      [t('I order every month now.', '毎月の楽しみになっています。'), t('Aichi', '愛知県')],
    ];
    return (
      <Marquee
        aria-label={t('Reviews', 'お客様の声')}
        pauseLabel={t('Stop', '止める')}
        playLabel={t('Start', '動かす')}
      >
        {reviews.map(([review, place]) => (
          <Card key={review} style={{ width: '15rem' }}>
            <Card.Body>
              <Text>{review}</Text>
              <Text tone="muted">{place}</Text>
            </Card.Body>
          </Card>
        ))}
      </Marquee>
    );
  },
};

/** Logos can be links. The band waits while one of them has keyboard focus. */
export const Logos: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    const shops = ['Lilium', 'HANAYA', 'petal & co.', 'Yuri no Mori', 'BLOOM', 'Kaori'];
    return (
      <Marquee
        aria-label={t('Shops', '取扱店')}
        speed={-60}
        pauseLabel={t('Stop', '止める')}
        playLabel={t('Start', '動かす')}
      >
        {shops.map((shop) => (
          <Button key={shop} as="a" href="#shop" variant="ghost" size="lg">
            {shop}
          </Button>
        ))}
      </Marquee>
    );
  },
};
