import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RollingNumber } from './RollingNumber';
import { rollingNumber } from '../../utils/rollingNumber';

const digits = (root: Element) =>
  Array.from(root.querySelectorAll('[data-digit]'), (d) => d.getAttribute('data-digit')).join('');

describe('RollingNumber', () => {
  it('reads as one number and hides the reels', () => {
    const { container } = render(<RollingNumber value={1440} locale="en-US" />);
    expect(screen.getByText('1,440')).toHaveClass('lily-visually-hidden');
    expect(container.querySelector('.lily-rolling-number__view')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(digits(container)).toBe('1440');
  });

  it('keeps the element of each place when digits are added', () => {
    const { container, rerender } = render(<RollingNumber value={95} locale="en-US" />);
    const [tens, ones] = Array.from(container.querySelectorAll('[data-digit]'));
    rerender(<RollingNumber value={105} locale="en-US" />);
    const after = Array.from(container.querySelectorAll('[data-digit]'));
    expect(after[1]).toBe(tens);
    expect(after[2]).toBe(ones);
    expect(digits(container)).toBe('105');
  });

  it('gives every character its own key and always uses the digits 0–9', () => {
    const { text, parts } = rollingNumber(-1234567.89, 'ar-EG', { minimumFractionDigits: 2 });
    expect(text).toMatch(/1.*234.*567.*89/);
    expect(new Set(parts.map((p) => p.key)).size).toBe(parts.length);
    expect(parts.filter((p) => p.type === 'digit').map((p) => p.value).join('')).toBe('123456789');
  });
});
