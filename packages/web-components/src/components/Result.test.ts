import { afterEach, describe, expect, it } from 'vitest';
import '../define';

afterEach(() => {
  document.body.replaceChildren();
});

describe('lily-result title', () => {
  it('is a heading, level 2 by default', () => {
    document.body.innerHTML =
      '<lily-result title="Done"></lily-result><lily-result title="Done" heading-level="1"></lily-result>';
    expect([...document.querySelectorAll('.lily-result__title')].map((el) => el.tagName)).toEqual([
      'H2',
      'H1',
    ]);
  });
});
