import type { Meta, StoryObj } from '@storybook/react';
import { Card } from '../Card';
import { Heading, Text } from '../Typography';
import { Flower } from '../../storybook/Flower';
import { FlipCard } from './FlipCard';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Data Display/Flip Card',
  component: FlipCard,
  tags: ['autodocs'],
} satisfies Meta<typeof FlipCard>;

export default meta;
type Story = StoryObj<typeof FlipCard>;


export const Default: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <div style={{ width: 'min(100%, 16rem)' }}>
        <FlipCard
          flipLabel={t('Flip the card', 'カードを裏返す')}
          back={
            <Card.Body>
              <Heading level={3}>{t('How to grow it', '育て方')}</Heading>
              <Text>
                {t(
                  'Plant the bulb in autumn, three bulbs deep, where the roots stay cool.',
                  '秋に、球根3つ分の深さに植えます。根元が日陰になる場所を選んでください。',
                )}
              </Text>
            </Card.Body>
          }
        >
          <Flower
            color="var(--lily-color-primary-400)"
            background="var(--lily-color-primary-100)"
            petals={6}
          />
          <Card.Body>
            <Heading level={3}>{t('Sasayuri', 'ササユリ')}</Heading>
            <Text>{t('Flowers in June', '6月に咲きます')}</Text>
          </Card.Body>
        </FlipCard>
      </div>
    );
  },
};
