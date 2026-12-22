import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppShell } from './AppShell';

const ui = (
  <AppShell header="Lily" sidebar={<a href="#orders">Orders</a>}>
    <h1>Home</h1>
  </AppShell>
);
const toggle = () => screen.getByRole('button', { name: 'Open menu' });

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AppShell', () => {
  it('renders the page landmarks and a skip link to main', async () => {
    render(ui);
    expect(screen.getByRole('banner')).toHaveTextContent('Lily');
    expect(screen.queryByRole('dialog')).toBeNull();
    await userEvent.click(screen.getByRole('link', { name: 'Skip to main content' }));
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('opens the sidebar as a dialog and returns focus on Escape', async () => {
    render(ui);
    await userEvent.click(toggle());
    const dialog = screen.getByRole('dialog', { name: 'Menu' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(toggle()).toHaveFocus();
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes on a click outside, the close button, or following a link', async () => {
    render(ui);
    const closers = [
      () => screen.getByRole('heading'),
      () => screen.getByRole('button', { name: 'Close menu' }),
      () => screen.getByRole('link', { name: 'Orders' }),
    ];
    for (const target of closers) {
      await userEvent.click(toggle());
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      await userEvent.click(target());
      expect(screen.queryByRole('dialog')).toBeNull();
    }
  });

  it('closes when the viewport becomes wide enough for the sidebar', async () => {
    let onChange = () => {};
    const media = {
      matches: false,
      addEventListener: (_type: string, fn: () => void) => {
        onChange = fn;
      },
      removeEventListener: () => {},
    };
    vi.spyOn(window, 'matchMedia').mockReturnValue(media as unknown as MediaQueryList);
    render(ui);
    await userEvent.click(toggle());
    media.matches = true;
    act(() => onChange());
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
