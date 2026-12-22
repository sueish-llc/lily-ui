import type { Meta, StoryObj } from '@storybook/react';
import { Heading, Text } from '../Typography';
import { FlowerField } from './FlowerField';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Media/Flower Field',
  component: FlowerField,
  tags: ['autodocs'],
} satisfies Meta<typeof FlowerField>;

export default meta;
type Story = StoryObj<typeof FlowerField>;

export const Default: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <FlowerField
        {...args}
        stopBreezeLabel={t('Stop the breeze', '風を止める')}
        startBreezeLabel={t('Start the breeze', '風を吹かせる')}
        openLabel={t('Open the flowers', '花を咲かせる')}
        closeLabel={t('Close the flowers', 'つぼみに戻す')}
      >
        <Heading level={1}>{t('The lilies are out', '百合が咲きました')}</Heading>
        <Text>
          {t('Run a finger or the pointer through the flowers.', '花を指やカーソルでなぞってみてください。')}
        </Text>
      </FlowerField>
    );
  },
};
