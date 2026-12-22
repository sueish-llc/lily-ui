import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Text } from '../Typography';
import { PetalMenu } from './PetalMenu';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Actions/Petal Menu',
  component: PetalMenu,
  tags: ['autodocs'],
} satisfies Meta<typeof PetalMenu>;

export default meta;
type Story = StoryObj<typeof PetalMenu>;

const ICONS = {
  photo: 'M4 7h3l2-2h6l2 2h3v12H4zM12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7',
  note: 'M6 3h9l4 4v14H6zM9 11h7M9 15h5',
  voice: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3M6 11a6 6 0 0 0 12 0M12 17v4',
  place: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  date: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
};

function Glyph({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

const useItems = (locale: StoryLocale) => {
  const t = makeT(locale);
  const [chosen, setChosen] = useState<string | null>(null);
  const labels: [keyof typeof ICONS, string][] = [
    ['photo', t('Photo', '写真')],
    ['note', t('Note', 'メモ')],
    ['voice', t('Voice', '音声')],
    ['place', t('Place', '場所')],
    ['link', t('Link', 'リンク')],
    ['date', t('Date', '日付')],
  ];
  const items = labels.map(([name, label]) => ({
    label,
    icon: <Glyph name={name} />,
    onSelect: () => setChosen(label),
  }));
  const message = chosen
    ? t(`You chose ${chosen}.`, `「${chosen}」を選びました。`)
    : t('Press the button to open the flower.', 'ボタンを押すと花がひらきます。');
  return { t, items, message };
};

function Demo({ locale, count }: { locale: StoryLocale; count: number }) {
  const { t, items, message } = useItems(locale);
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: '7rem', paddingBlockEnd: '7rem' }}>
      <Text role="status">{message}</Text>
      <PetalMenu label={t('Add', '追加')} items={items.slice(0, count)} />
    </div>
  );
}

function Corner({ locale }: { locale: StoryLocale }) {
  const { t, items, message } = useItems(locale);
  return (
    <div style={{ minHeight: '28rem' }}>
      <Text role="status">{message}</Text>
      <div style={{ position: 'fixed', insetInlineEnd: '1rem', insetBlockEnd: '1rem' }}>
        <PetalMenu label={t('Add', '追加')} items={items.slice(0, 5)} />
      </div>
    </div>
  );
}

export const Default: Story = {
  args: { label: '', items: [] },
  render: (_args, { globals }) => <Demo locale={globals.locale as StoryLocale} count={6} />,
};

export const FourPetals: Story = {
  args: { label: '', items: [] },
  render: (_args, { globals }) => <Demo locale={globals.locale as StoryLocale} count={4} />,
};

/** In a corner the flower moves inward as it opens. */
export const InACorner: Story = {
  args: { label: '', items: [] },
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, height: '30rem' } } },
  render: (_args, { globals }) => <Corner locale={globals.locale as StoryLocale} />,
};
