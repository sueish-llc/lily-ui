import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/vue';
import { h } from 'vue';
import Calendar from '../Calendar/Calendar.vue';
import CloseButton from '../CloseButton/CloseButton.vue';
import Modal from '../Modal/Modal.vue';
import LocaleProvider from './LocaleProvider.vue';

afterEach(cleanup);

const december = Temporal.PlainDate.from('2026-12-22');
const button = (name: string) => screen.getByRole('button', { name });

describe('LocaleProvider', () => {
  it('sets the language of texts and dates, and follows changes', async () => {
    const { rerender } = render(LocaleProvider, {
      props: { locale: 'ja' },
      slots: { default: () => h(Calendar, { modelValue: december }) },
    });
    expect(button('前の月')).toBeInTheDocument();
    expect(screen.getByText('2026年12月')).toBeInTheDocument();
    await rerender({ locale: 'en' });
    expect(button('Previous month')).toBeInTheDocument();
    expect(screen.getByText('December 2026')).toBeInTheDocument();
  });

  it('puts a text passed to a component first, then the texts of the provider', () => {
    render(LocaleProvider, {
      props: { locale: 'ja', messages: { close: 'とじる' } },
      slots: { default: () => [h(CloseButton), h(CloseButton, { label: 'やめる' })] },
    });
    expect(button('とじる')).toBeInTheDocument();
    expect(button('やめる')).toBeInTheDocument();
  });

  it('follows the locale of the component itself', () => {
    render(LocaleProvider, {
      props: { locale: 'ja' },
      slots: { default: () => h(Calendar, { modelValue: december, locale: 'en-US' }) },
    });
    expect(button('Previous month')).toBeInTheDocument();
  });

  it('reaches dialogs', () => {
    render(LocaleProvider, {
      props: { locale: 'ja' },
      slots: { default: () => h(Modal, { open: true, title: '設定' }) },
    });
    expect(button('閉じる')).toBeInTheDocument();
  });
});
