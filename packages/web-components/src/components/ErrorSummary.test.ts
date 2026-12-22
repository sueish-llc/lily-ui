import { afterEach, describe, expect, it } from 'vitest';
import '../define';

const errors = JSON.stringify([
  { targetId: 'email', message: 'メールアドレスを入力してください' },
  { message: '<b>通信に失敗しました</b>' },
]);

afterEach(() => {
  document.body.replaceChildren();
});

describe('lily-error-summary', () => {
  it('takes focus when errors appear and links to the control inside a custom element', () => {
    document.body.innerHTML =
      '<lily-error-summary title="確認"></lily-error-summary><lily-input id="email"></lily-input>';
    const host = document.querySelector('lily-error-summary')!;
    expect(host.childElementCount).toBe(0);

    host.setAttribute('errors', errors);
    const root = host.querySelector<HTMLElement>('.lily-error-summary')!;
    expect(document.activeElement).toBe(root);
    const heading = document.getElementById(root.getAttribute('aria-labelledby')!)!;
    expect(heading.tagName).toBe('H2');
    expect(heading.textContent).toBe('確認');
    // Messages are text, never HTML.
    expect(host.querySelector('b')).toBeNull();

    host.querySelector('a')!.click();
    const input = document.querySelector('input')!;
    expect(document.activeElement).toBe(input);

    host.setAttribute('errors', '[{"message":"one left"}]');
    expect(document.activeElement).toBe(input);
    host.setAttribute('errors', '[]');
    expect(host.childElementCount).toBe(0);
  });

  it('honors focus-on-show="false" and ignores malformed JSON', () => {
    document.body.innerHTML = `<lily-error-summary focus-on-show="false" errors='${errors}'></lily-error-summary>`;
    const host = document.querySelector<HTMLElement>('lily-error-summary')!;
    expect(document.activeElement).toBe(document.body);
    host.focus();
    expect(document.activeElement).toBe(host.firstElementChild);
    host.setAttribute('errors', '{oops');
    expect(host.childElementCount).toBe(0);
  });
});
