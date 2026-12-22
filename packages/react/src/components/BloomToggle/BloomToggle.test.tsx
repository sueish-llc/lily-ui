import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { BloomToggle } from './BloomToggle';

describe('BloomToggle', () => {
  it('toggles, reports the new state and throws pollen only after a press', () => {
    const onPressedChange = vi.fn();
    render(<BloomToggle label="Favorite" onPressedChange={onPressedChange} />);
    const button = screen.getByRole('button', { name: 'Favorite', pressed: false });
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveAttribute('data-burst', 'true');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).not.toHaveAttribute('data-burst');
    expect(onPressedChange.mock.calls).toEqual([[true], [false]]);
  });

  it('starts open without pollen and keeps its name next to visible text', () => {
    render(<BloomToggle defaultPressed>Favorite</BloomToggle>);
    const button = screen.getByRole('button', { name: 'Favorite', pressed: true });
    expect(button).toHaveClass('lily-bloom-toggle--text');
    expect(button).not.toHaveAttribute('data-burst');
  });

  it('follows the controlled state', () => {
    render(<BloomToggle label="Favorite" pressed={false} />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
  });
});
