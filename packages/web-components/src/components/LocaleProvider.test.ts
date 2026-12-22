import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { defineLilyElements } from '../elements';
import { toast } from './Toast';

beforeAll(() => defineLilyElements());
afterEach(() => document.body.replaceChildren());

const has = (label: string) => document.querySelector(`[aria-label="${label}"]`) !== null;

describe('<lily-locale-provider>', () => {
  it('sets the language of texts and dates, and follows changes', () => {
    document.body.innerHTML = `<lily-locale-provider locale="ja">
      <lily-calendar value="2026-12-22"></lily-calendar>
    </lily-locale-provider>`;
    expect(has('前の月')).toBe(true);
    expect(document.body.textContent).toContain('2026年12月');
    document.querySelector('lily-locale-provider')!.setAttribute('locale', 'en');
    expect(has('Previous month')).toBe(true);
    expect(document.body.textContent).toContain('December 2026');
  });

  it('puts a text set on a component first, then the texts of the provider', () => {
    document.body.innerHTML = `<lily-locale-provider locale="ja" messages='{"close":"とじる"}'>
      <lily-close-button></lily-close-button>
      <lily-close-button label="やめる"></lily-close-button>
    </lily-locale-provider>`;
    expect(has('とじる')).toBe(true);
    expect(has('やめる')).toBe(true);
  });

  it('takes what it does not set from the provider around it', () => {
    document.body.innerHTML = `<lily-locale-provider locale="ja">
      <lily-locale-provider messages='{"copy":"写す"}'><lily-close-button></lily-close-button></lily-locale-provider>
    </lily-locale-provider>`;
    expect(has('閉じる')).toBe(true);
  });

  it('follows the locale of the component itself', () => {
    document.body.innerHTML = `<lily-locale-provider locale="ja">
      <lily-calendar value="2026-12-22" locale="en-US"></lily-calendar>
    </lily-locale-provider>`;
    expect(has('Previous month')).toBe(true);
  });

  it('reaches what is inside an open dialog, also when the language changes', () => {
    document.body.innerHTML = `<lily-locale-provider locale="ja">
      <lily-modal open title="設定"><lily-calendar value="2026-12-22"></lily-calendar></lily-modal>
    </lily-locale-provider>`;
    const inDialog = (label: string) =>
      document.querySelectorAll(`[role="dialog"] [aria-label="${label}"]`).length;
    expect(inDialog('閉じる')).toBe(1);
    expect(inDialog('前の月')).toBe(1);
    document.querySelector('lily-locale-provider')!.setAttribute('locale', 'en');
    expect(inDialog('Close')).toBe(1);
    expect(inDialog('Previous month')).toBe(1);
  });

  it('reaches toasts', () => {
    document.body.innerHTML = '<lily-locale-provider locale="ja"></lily-locale-provider>';
    toast({ message: '保存しました' });
    expect(has('通知')).toBe(true);
    expect(has('通知を閉じる')).toBe(true);
    document.querySelector('lily-locale-provider')!.setAttribute('locale', 'en');
    expect(has('Notifications')).toBe(true);
    expect(has('Dismiss notification')).toBe(true);
  });
});
