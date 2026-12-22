import { afterEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/vue';
import SkipLink from './SkipLink.vue';

afterEach(() => {
  document.body.replaceChildren();
});

describe('SkipLink', () => {
  it('moves focus to a target that is not focusable by itself', () => {
    const main = document.createElement('main');
    main.id = 'main';
    document.body.append(main);
    render(SkipLink, { slots: { default: '本文へ移動' } });
    const link = screen.getByRole('link', { name: '本文へ移動' });
    expect(link).toHaveClass('lily-skip-link');
    link.click();
    expect(main).toHaveFocus();
    main.blur();
    expect(main).not.toHaveAttribute('tabindex');
  });
});
