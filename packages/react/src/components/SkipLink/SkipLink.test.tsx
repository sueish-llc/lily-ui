import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SkipLink } from './SkipLink';

afterEach(() => {
  window.location.hash = '';
});

describe('SkipLink', () => {
  it('moves focus to a target that is not focusable by itself', async () => {
    render(
      <>
        <SkipLink>本文へ移動</SkipLink>
        <main id="main">
          <button>next</button>
        </main>
      </>,
    );
    await userEvent.tab();
    expect(screen.getByRole('link', { name: '本文へ移動' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const main = screen.getByRole('main');
    expect(main).toHaveFocus();
    // The URL is untouched, so hash-based routers don't navigate.
    expect(window.location.hash).toBe('');

    await userEvent.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    expect(main).not.toHaveAttribute('tabindex');
  });

  it('leaves the click to the browser when the target is missing or already handled', () => {
    const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    render(
      <>
        <SkipLink href="#nope">missing</SkipLink>
        <SkipLink onClick={onClick}>handled</SkipLink>
        <main id="main" />
      </>,
    );
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    screen.getByText('missing').dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);

    screen.getByText('handled').click();
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole('main')).not.toHaveFocus();
  });
});
