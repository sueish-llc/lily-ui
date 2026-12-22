import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LocaleProvider } from './LocaleProvider';
import { Calendar } from '../components/Calendar';
import { CloseButton } from '../components/CloseButton';
import { Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { TagInput } from '../components/TagInput';
import { ToastProvider, useToast } from '../components/Toast';
import { axe } from 'vitest-axe';
import { axeOptions } from '../test/axe';
import { extendLocale, messagesFor, DEFAULT_LOCALE_SETTINGS } from '../utils/messages';

const button = (name: string) => screen.getByRole('button', { name });
const december = Temporal.PlainDate.from('2026-12-22');

describe('LocaleProvider', () => {
  it('uses English without a provider', () => {
    render(<CloseButton />);
    expect(button('Close')).toBeInTheDocument();
  });

  it('sets the language of texts and dates', async () => {
    const { container } = render(
      <LocaleProvider locale="ja">
        <Calendar defaultValue={december} />
        <Pagination count={3} page={1} onChange={() => {}} />
        <TagInput aria-label="花" defaultValue={['ユリ']} />
      </LocaleProvider>,
    );
    expect(button('前の月')).toBeInTheDocument();
    expect(screen.getByText('2026年12月')).toBeInTheDocument();
    expect(button('2ページ目')).toBeInTheDocument();
    expect(button('ユリを削除')).toBeInTheDocument();
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });

  it('puts a text passed to a component first, then the texts of the provider', () => {
    render(
      <LocaleProvider locale="ja" messages={{ close: 'とじる' }}>
        <CloseButton />
        <CloseButton label="やめる" />
      </LocaleProvider>,
    );
    expect(button('とじる')).toBeInTheDocument();
    expect(button('やめる')).toBeInTheDocument();
  });

  it('follows the locale of the component itself', () => {
    render(
      <LocaleProvider locale="ja">
        <Calendar defaultValue={december} locale="en-US" />
      </LocaleProvider>,
    );
    expect(button('Previous month')).toBeInTheDocument();
    expect(screen.getByText('December 2026')).toBeInTheDocument();
  });

  it('reaches dialogs and toasts', async () => {
    function Page() {
      const { toast } = useToast();
      return (
        <>
          <button onClick={() => toast({ message: '保存しました' })}>保存</button>
          <Modal open onClose={() => {}} title="設定">
            本文
          </Modal>
        </>
      );
    }
    render(
      <LocaleProvider locale="ja">
        <ToastProvider>
          <Page />
        </ToastProvider>
      </LocaleProvider>,
    );
    expect(button('閉じる')).toBeInTheDocument();
    await userEvent.click(screen.getByText('保存'));
    expect(button('通知を閉じる')).toBeInTheDocument();
  });
});

describe('messages', () => {
  it('has the same placeholders in every language', () => {
    const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    const en = messagesFor('en');
    const ja = messagesFor('ja');
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(placeholders(ja[key]), key).toEqual(placeholders(en[key]));
    }
  });

  it('uses English texts for a language without a translation', () => {
    expect(messagesFor('fr').close).toBe('Close');
  });

  it('keeps the texts of the outer provider while the language stays the same', () => {
    const outer = extendLocale(DEFAULT_LOCALE_SETTINGS, 'ja', { close: 'とじる' });
    expect(extendLocale(outer, 'ja-JP', undefined).messages.close).toBe('とじる');
    expect(extendLocale(outer, undefined, { copy: '写す' }).messages.close).toBe('とじる');
    expect(extendLocale(outer, 'en', undefined).messages.close).toBe('Close');
  });

  it('is the same file in all three packages', () => {
    const files = Object.values(
      import.meta.glob<string>('../../../{react,vue,web-components}/src/utils/messages.ts', {
        eager: true,
        query: '?raw',
        import: 'default',
      }),
    );
    expect(files).toHaveLength(3);
    expect(new Set(files).size).toBe(1);
  });
});
