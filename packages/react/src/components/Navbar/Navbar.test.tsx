import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Navbar } from './Navbar';

describe('Navbar', () => {
  it('toggles the collapsible region', async () => {
    render(
      <Navbar brand="Lily">
        <a href="#docs">Docs</a>
      </Navbar>,
    );
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes when a link is followed, and keeps focus', async () => {
    render(
      <Navbar brand="Lily">
        <a href="#docs">Docs</a>
        <button type="button">Search</button>
      </Navbar>,
    );
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    await userEvent.click(toggle);
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(screen.getByRole('link', { name: 'Docs' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('closes on Escape and returns focus to the toggle', async () => {
    render(
      <Navbar brand="Lily">
        <a href="#docs">Docs</a>
      </Navbar>,
    );
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    await userEvent.click(toggle);
    screen.getByRole('link', { name: 'Docs' }).focus();
    await userEvent.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('closes on a press outside, without taking focus', async () => {
    render(
      <>
        <Navbar brand="Lily" defaultOpen>
          <a href="#docs">Docs</a>
        </Navbar>
        <button type="button">Outside</button>
      </>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
    expect(screen.getByRole('button', { name: 'Toggle navigation' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus();
  });

  it('closes when Tab leaves it', async () => {
    render(
      <>
        <Navbar brand="Lily" defaultOpen>
          <a href="#docs">Docs</a>
          <a href="#about">About</a>
        </Navbar>
        <button type="button">Outside</button>
      </>,
    );
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    screen.getByRole('link', { name: 'Docs' }).focus();
    await userEvent.tab();
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.tab();
    await waitFor(() => expect(toggle).toHaveAttribute('aria-expanded', 'false'));
    expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus();
  });

  it('can be controlled', async () => {
    const onOpenChange = vi.fn();
    const view = (open: boolean) => (
      <Navbar brand="Lily" open={open} onOpenChange={onOpenChange}>
        <a href="#docs">Docs</a>
      </Navbar>
    );
    const { rerender } = render(view(false));
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    await userEvent.click(toggle);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    rerender(view(true));
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(onOpenChange).toHaveBeenCalledTimes(2);
  });
});
