import type { Meta, StoryObj } from '@storybook/react';
import { LocaleProvider } from './LocaleProvider';
import { Calendar } from '../components/Calendar';
import { FileUpload } from '../components/FileUpload';
import { Pagination } from '../components/Pagination';
import { toPlainDate } from '../utils/datetime';

const meta = {
  title: 'Foundations/Locale Provider',
  component: LocaleProvider,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '部品がはじめから持っている文言（「閉じる」「前の月」など）の言語と、日付や数字の書き方をまとめて切り替えます。' +
          'スクリーンリーダーだけが読む文言も対象です。\n\n' +
          'Sets the language of the texts that components bring along, and the format of dates and numbers.',
      },
    },
  },
  argTypes: { locale: { control: 'inline-radio', options: ['en', 'ja'] } },
  render: (args) => (
    <LocaleProvider {...args}>
      <div style={{ display: 'grid', gap: 'var(--lily-space-6)', justifyItems: 'start' }}>
        <Calendar defaultValue={toPlainDate('2026-12-22')} />
        <Pagination count={5} page={2} onChange={() => {}} />
        <FileUpload />
      </div>
    </LocaleProvider>
  ),
} satisfies Meta<typeof LocaleProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Japanese: Story = { args: { locale: 'ja' } };

export const English: Story = { args: { locale: 'en' } };

export const OwnTexts: Story = {
  args: { locale: 'ja', messages: { dropFiles: 'ここに写真をドラッグするか、クリックして選択' } },
};
