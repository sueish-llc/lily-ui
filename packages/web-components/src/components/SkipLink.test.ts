import { afterEach, describe, expect, it } from 'vitest';
import '../define';

afterEach(() => {
  document.body.replaceChildren();
});

describe('lily-skip-link', () => {
  it('moves focus to a target that is not focusable by itself', () => {
    document.body.innerHTML =
      '<lily-skip-link>本文へ移動</lily-skip-link><main id="main"></main>';
    const link = document.querySelector<HTMLAnchorElement>('a.lily-skip-link')!;
    expect(link.textContent).toBe('本文へ移動');
    link.click();
    expect(document.activeElement).toBe(document.querySelector('main'));
  });

  it('falls back to a default label that survives re-renders', () => {
    document.body.innerHTML = '<lily-skip-link></lily-skip-link>';
    document.querySelector('lily-skip-link')!.setAttribute('href', '#content');
    const link = document.querySelector('a.lily-skip-link')!;
    expect(link.textContent).toBe('Skip to main content');
    expect(link.getAttribute('href')).toBe('#content');
  });
});
