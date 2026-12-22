import { afterEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/vue';
import { h } from 'vue';
import ThemeProvider from '../ThemeProvider/ThemeProvider.vue';
import ThemeToggle from './ThemeToggle.vue';

afterEach(() => document.documentElement.removeAttribute('data-theme'));

describe('ThemeToggle', () => {
  it('switches the theme of the provider', async () => {
    render(ThemeProvider, {
      props: { defaultMode: 'light', enablePersistence: false },
      slots: { default: () => h(ThemeToggle) },
    });
    const button = screen.getByRole('button', { name: 'Dark theme' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });
});
