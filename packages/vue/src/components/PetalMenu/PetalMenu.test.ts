import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/vue';
import PetalMenu from './PetalMenu.vue';

describe('PetalMenu', () => {
  it('opens, emits the chosen item and returns focus', async () => {
    const items = [{ label: 'Photo' }, { label: 'Help', href: '#help' }];
    const { emitted } = render(PetalMenu, { props: { label: 'Add', items } });
    const toggle = screen.getByRole('button', { name: 'Add' });
    await fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Help' })).toHaveAttribute('href', '#help');
    await fireEvent.click(screen.getByRole('button', { name: 'Photo' }));
    expect(emitted().select).toEqual([[items[0], 0]]);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
    await fireEvent.click(toggle);
    await fireEvent.keyDown(toggle, { key: 'Escape' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
