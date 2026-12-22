import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/vue';
import RollingNumber from './RollingNumber.vue';

describe('RollingNumber', () => {
  it('reads as one number and keeps the element of each place', async () => {
    const { container, rerender } = render(RollingNumber, { props: { value: 95, locale: 'en-US' } });
    const [tens, ones] = Array.from(container.querySelectorAll('[data-digit]'));
    await rerender({ value: 1105 });
    expect(screen.getByText('1,105')).toHaveClass('lily-visually-hidden');
    const after = Array.from(container.querySelectorAll('[data-digit]'));
    expect(after.map((d) => d.getAttribute('data-digit')).join('')).toBe('1105');
    expect(after[2]).toBe(tens);
    expect(after[3]).toBe(ones);
  });
});
