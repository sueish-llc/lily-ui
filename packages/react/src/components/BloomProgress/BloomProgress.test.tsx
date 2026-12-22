import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BloomProgress } from './BloomProgress';

describe('BloomProgress', () => {
  it('exposes the value and opens the flower to match', () => {
    const { rerender } = render(<BloomProgress label="Upload" value={2} max={6} />);
    const el = screen.getByRole('progressbar', { name: 'Upload' });
    expect(el).toHaveAttribute('aria-valuenow', '2');
    expect(el).toHaveAttribute('aria-valuemax', '6');
    expect(el).toHaveTextContent('33%');
    expect(el.style.getPropertyValue('--lily-bloom-progress-value')).toBe('0.3333');
    expect(el).not.toHaveAttribute('data-complete');
    rerender(<BloomProgress label="Upload" value={9} max={6} showValue={false} />);
    expect(el).toHaveAttribute('aria-valuenow', '6');
    expect(el).toHaveAttribute('data-complete');
    expect(el).toHaveTextContent('');
  });

  it('does not round up to 100% early', () => {
    render(<BloomProgress label="Upload" value={99.9} />);
    expect(screen.getByRole('progressbar')).toHaveTextContent('99%');
  });
});
