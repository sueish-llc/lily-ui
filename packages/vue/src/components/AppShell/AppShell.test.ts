import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/vue';
import { h } from 'vue';
import AppShell from './AppShell.vue';

const slots = {
  header: () => 'Lily',
  sidebar: () => h('a', { href: '#orders' }, 'Orders'),
  default: () => h('h1', 'Home'),
};
const toggle = () => screen.getByRole('button', { name: 'Open menu' });

describe('AppShell', () => {
  it('opens the sidebar as a dialog and returns focus on Escape', async () => {
    render(AppShell, { slots });
    expect(screen.getByRole('banner')).toHaveTextContent('Lily');
    expect(screen.getByRole('main')).toHaveTextContent('Home');
    toggle().focus();
    await fireEvent.click(toggle());
    const dialog = screen.getByRole('dialog', { name: 'Menu' });
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));

    await fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(toggle()).toHaveFocus();
  });

  it('closes when a link is followed', async () => {
    render(AppShell, { slots });
    await fireEvent.click(toggle());
    await fireEvent.click(screen.getByRole('link', { name: 'Orders' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
