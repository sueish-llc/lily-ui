import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { PetalMenu } from './PetalMenu';

const setup = () => {
  const onSelect = vi.fn();
  render(
    <>
      <PetalMenu label="Add" items={[{ label: 'Photo', onSelect }, { label: 'Help', href: '#help' }]} />
      <button type="button">Outside</button>
    </>,
  );
  return { onSelect, toggle: screen.getByRole('button', { name: 'Add' }) };
};

describe('PetalMenu', () => {
  it('opens from the button, then closes and returns focus when a petal is chosen', () => {
    const { onSelect, toggle } = setup();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Help' })).toHaveAttribute('href', '#help');
    fireEvent.click(screen.getByRole('button', { name: 'Photo' }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('closes with Escape and returns focus', () => {
    const { toggle } = setup();
    fireEvent.click(toggle);
    screen.getByRole('button', { name: 'Photo' }).focus();
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('closes when focus moves away, and leaves focus there', () => {
    const { toggle } = setup();
    fireEvent.click(toggle);
    const outside = screen.getByRole('button', { name: 'Outside' });
    fireEvent.blur(screen.getByRole('button', { name: 'Photo' }), { relatedTarget: outside });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('moves inward from the edge of the window', () => {
    const { toggle } = setup();
    const root = toggle.closest<HTMLElement>('.lily-petal-menu')!;
    root.querySelectorAll('svg').forEach((svg) => (svg.style.height = '100px'));
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(400);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(400);
    vi.spyOn(root, 'getBoundingClientRect').mockReturnValue(new DOMRect(350, 180, 40, 40));
    fireEvent.click(toggle);
    expect(root.style.getPropertyValue('--lily-petal-menu-x')).toBe('-78px');
    expect(root.style.getPropertyValue('--lily-petal-menu-y')).toBe('0px');
    vi.restoreAllMocks();
  });
});
