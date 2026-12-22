import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/vue';
import BloomProgress from './BloomProgress.vue';

describe('BloomProgress', () => {
  it('exposes the value and opens the flower to match', () => {
    render(BloomProgress, { props: { label: 'Upload', value: 2, max: 6, size: 'lg' } });
    const el = screen.getByRole('progressbar', { name: 'Upload' });
    expect(el.className).toBe('lily-bloom-progress lily-bloom-progress--lg');
    expect(el).toHaveAttribute('aria-valuenow', '2');
    expect(el).toHaveTextContent('33%');
    expect(el.style.getPropertyValue('--lily-bloom-progress-value')).toBe('0.3333');
  });
});
