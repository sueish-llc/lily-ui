import type { Meta, StoryObj } from '@storybook/react';
import { Card } from '../Card';
import { Heading, Text } from '../Typography';
import { Flower } from '../../storybook/Flower';
import { ScrollStack } from './ScrollStack';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Layout/Scroll Stack',
  component: ScrollStack,
  tags: ['autodocs'],
} satisfies Meta<typeof ScrollStack>;

export default meta;
type Story = StoryObj<typeof ScrollStack>;


export const Default: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    const steps = [
      [t('Choose the flowers', '花を選ぶ'), t('Pick a color, or leave it to the florist.', '色だけ決めて、花屋に任せることもできます。'), 'primary-400', 'primary-100'],
      [t('Pick a day', '届ける日を決める'), t('We deliver from three days after your order.', 'ご注文の3日後からお届けします。'), 'accent-500', 'accent-100'],
      [t('Add a card', 'カードを添える'), t('Write up to 100 characters.', 'メッセージは100文字まで書けます。'), 'neutral-0', 'info-300'],
      [t('It arrives in bud', 'つぼみで届く'), t('The lilies open over about a week.', '1週間ほどかけて、順に咲いていきます。'), 'warning-300', 'success-700'],
    ] as const;
    return (
      <div style={{ display: 'grid', gap: '1.5rem', maxWidth: '32rem', paddingBottom: '50vh' }}>
        <Text>{t('Scroll down, and the cards pile up.', '下へスクロールすると、カードが重なっていきます。')}</Text>
        <ScrollStack>
          {steps.map(([title, text, color, background]) => (
            <div key={title}>
              <Flower
                color={`var(--lily-color-${color})`}
                background={`var(--lily-color-${background})`}
                petals={6}
              />
              <Card.Body>
                <Heading level={3}>{title}</Heading>
                <Text>{text}</Text>
              </Card.Body>
            </div>
          ))}
        </ScrollStack>
      </div>
    );
  },
};
