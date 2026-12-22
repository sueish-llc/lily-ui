import { afterEach, describe, expect, it } from 'vitest';
import '../define';

afterEach(() => {
  document.body.replaceChildren();
});

const input = () => document.querySelector('input')!;
const toggle = () => document.querySelector<HTMLButtonElement>('button')!;

describe('lily-password-input', () => {
  it('toggles in place and keeps the text through re-renders', () => {
    document.body.innerHTML =
      '<lily-password-input aria-label="Password" value="a"></lily-password-input>';
    const host = document.querySelector('lily-password-input')!;
    const before = input();
    expect(before.type).toBe('password');
    before.value = 'secret';
    toggle().click();
    expect(input()).toBe(before);
    expect(before.type).toBe('text');
    expect(toggle().getAttribute('aria-pressed')).toBe('true');

    host.setAttribute('size', 'lg');
    expect(input().value).toBe('secret');
    expect(input().type).toBe('text');
    host.setAttribute('value', 'b');
    expect(input().value).toBe('b');
  });

  it('hides the text again on submit', () => {
    document.body.innerHTML =
      '<form><lily-password-input aria-label="Password"></lily-password-input></form>';
    toggle().click();
    expect(input().type).toBe('text');
    document.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(input().type).toBe('password');
  });

  it('is wired by lily-form-field', async () => {
    document.body.innerHTML =
      '<lily-form-field label="Password" error="Too short"><lily-password-input></lily-password-input></lily-form-field>';
    await Promise.resolve();
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(document.querySelector('label')!.htmlFor).toBe(input().id);
  });
});
