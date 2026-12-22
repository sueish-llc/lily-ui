import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { FormField } from '../FormField';
import { BloomSlider } from './BloomSlider';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Forms/Bloom Slider',
  component: BloomSlider,
  tags: ['autodocs'],
} satisfies Meta<typeof BloomSlider>;

export default meta;
type Story = StoryObj<typeof BloomSlider>;

function Demo({ locale }: { locale: StoryLocale }) {
  const t = makeT(locale);
  const [value, setValue] = useState(40);
  return (
    <FormField
      label={t(`Brightness: ${value}%`, `明るさ：${value}%`)}
      help={t('Move it quickly and the stem bends further.', 'すばやく動かすと、茎が大きくしなります。')}
    >
      <BloomSlider value={value} onChange={(event) => setValue(Number(event.target.value))} />
    </FormField>
  );
}

export const Default: Story = {
  render: (_args, { globals }) => <Demo locale={globals.locale as StoryLocale} />,
};

export const Steps: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <FormField label={t('Number of guests, 1 to 6', '人数（1〜6人）')}>
        <BloomSlider min={1} max={6} step={1} defaultValue={2} />
      </FormField>
    );
  },
};

export const Disabled: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return <BloomSlider disabled defaultValue={70} aria-label={t('Brightness', '明るさ')} />;
  },
};
