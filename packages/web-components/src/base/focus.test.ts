import { afterEach, describe, expect, it, vi } from 'vitest';
import '../define';

const mount = <T extends HTMLElement>(html: string): T => {
  document.body.innerHTML = html;
  return document.body.firstElementChild as T;
};
const button = (el: Element, name: string) =>
  [...el.querySelectorAll('button')].find(
    (b) => b.getAttribute('aria-label') === name || b.textContent === name,
  )!;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('focus across re-renders', () => {
  it('stays on the calendar button that was pressed', () => {
    const el = mount('<lily-calendar></lily-calendar>');
    const nav = el.querySelector('button')!;
    nav.focus();
    nav.click();
    expect(nav.isConnected).toBe(false);
    expect(document.activeElement).toBe(el.querySelector('button'));
  });

  it('stays on an authored child', () => {
    const el = mount('<lily-card><button>編集</button></lily-card>');
    const child = button(el, '編集');
    child.focus();
    el.setAttribute('variant', 'outline');
    expect(document.activeElement).toBe(child);
  });

  it('is not taken from elsewhere', () => {
    const el = mount('<lily-calendar></lily-calendar>');
    el.setAttribute('locale', 'ja');
    expect(document.activeElement).toBe(document.body);
  });
});

describe('leaving the date picker text field', () => {
  const setup = (attrs = '') => {
    const el = mount(`<lily-date-picker ${attrs}></lily-date-picker>`);
    const change = vi.fn();
    el.addEventListener('change', (e) => {
      change((e as CustomEvent).detail);
      el.setAttribute('value', (e as CustomEvent).detail ?? '');
    });
    const input = el.querySelector('input')!;
    const type = (text: string) => {
      input.focus();
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      button(el, 'Choose date').focus();
    };
    return { el, input, change, type };
  };

  it.each(['', '2026-12-24', 'abc'])('keeps the button that receives focus after "%s"', (text) => {
    const { el, input, type } = setup();
    const toggle = button(el, 'Choose date');
    type(text);
    expect(toggle.isConnected).toBe(true);
    expect(document.activeElement).toBe(toggle);
    expect(input.getAttribute('aria-invalid')).toBe(text === 'abc' ? 'true' : null);
  });

  it('commits a valid date once and clears an earlier error', () => {
    const { el, input, change, type } = setup();
    type('abc');
    type('2026-12-24');
    expect(change.mock.calls).toEqual([['2026-12-24']]);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(el.querySelector('.lily-datepicker--invalid')).toBeNull();
  });
});

it('a re-render does not reopen a combobox that was closed', () => {
  const el = mount(`<lily-combobox options='[{"value":"a","label":"A"}]'></lily-combobox>`);
  const input = () => el.querySelector('input')!;
  input().focus();
  input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  expect(input().getAttribute('aria-expanded')).toBe('false');
  el.setAttribute('value', 'a');
  el.setAttribute('size', 'lg');
  expect(document.activeElement).toBe(input());
  expect(input().getAttribute('aria-expanded')).toBe('false');
});
