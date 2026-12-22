import { afterEach, describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '../../providers/ThemeProvider';
import { ThemeToggle } from './ThemeToggle';

const root = document.documentElement;

afterEach(() => {
  root.removeAttribute('data-theme');
  root.removeAttribute('data-motion');
  Reflect.deleteProperty(document, 'startViewTransition');
});

const setup = () => {
  render(
    <ThemeProvider defaultMode="light" enablePersistence={false}>
      <ThemeToggle />
    </ThemeProvider>,
  );
  return screen.getByRole('button', { name: 'Dark theme' });
};

describe('ThemeToggle', () => {
  it('switches the theme in browsers without View Transitions', () => {
    const button = setup();
    expect(button).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(root).toHaveAttribute('data-theme', 'dark');
  });

  it('changes the page inside the transition, and skips it on the lighter tiers', () => {
    const start = vi.fn((update: () => void) => {
      update();
      // The theme must already be on <html> when the browser takes its picture.
      expect(root).toHaveAttribute('data-theme', 'dark');
      return { ready: Promise.reject(new Error('skipped')), finished: Promise.resolve() };
    });
    Object.assign(document, { startViewTransition: start });
    const button = setup();
    fireEvent.click(button);
    expect(start).toHaveBeenCalledTimes(1);

    root.setAttribute('data-motion', 'minimal');
    fireEvent.click(button);
    expect(start).toHaveBeenCalledTimes(1);
    expect(root).toHaveAttribute('data-theme', 'light');
  });
});
