import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/vue';
import BloomReveal from './BloomReveal.vue';

describe('BloomReveal', () => {
  it('shows its content when the browser cannot tell what is in view', () => {
    render(BloomReveal, { slots: { default: 'Lilies' } });
    const root = screen.getByText('Lilies');
    expect(root.className).toBe('lily-bloom-reveal');
    expect(root.getAttribute('data-state')).toBe('shown');
  });
});
