import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/vue';
import Navbar from './Navbar.vue';

afterEach(cleanup);

describe('Navbar', () => {
  it('keeps its own open state, and closes on Escape', async () => {
    render(Navbar, { props: { brand: 'Lily' }, slots: { default: '<a href="#docs">Docs</a>' } });
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    await fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    screen.getByRole('link', { name: 'Docs' }).focus();
    await fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  });

  it('can be controlled with v-model:open', async () => {
    const onUpdate = vi.fn();
    const { rerender } = render(Navbar, {
      props: { brand: 'Lily', open: false, 'onUpdate:open': onUpdate },
    });
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    await fireEvent.click(toggle);
    expect(onUpdate).toHaveBeenLastCalledWith(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await rerender({ open: true });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    await fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onUpdate).toHaveBeenLastCalledWith(false);
  });
});
