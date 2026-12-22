import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { BeforeAfter } from './BeforeAfter';

describe('BeforeAfter', () => {
  beforeEach(() => document.documentElement.setAttribute('data-motion', 'none'));
  afterEach(() => document.documentElement.removeAttribute('data-motion'));

  it('moves the edge with a named slider that tells its value', () => {
    const onChange = vi.fn();
    render(
      <BeforeAfter
        data-testid="root"
        aria-label="Compare the kitchen"
        before="old"
        after="new"
        defaultValue={30}
        onChange={onChange}
      />,
    );
    const slider = screen.getByRole('slider', { name: 'Compare the kitchen' });
    const root = screen.getByTestId('root');
    expect(root).not.toHaveAttribute('aria-label');
    expect(root.style.getPropertyValue('--lily-before-after-place')).toBe('30.00%');
    fireEvent.change(slider, { target: { value: '80' } });
    expect(onChange).toHaveBeenCalledWith(80);
    expect(slider).toHaveAttribute('aria-valuetext', 'Before 80%');
    expect(root.style.getPropertyValue('--lily-before-after-place')).toBe('80.00%');
  });

  it('stays where a controlled value puts it', () => {
    render(<BeforeAfter before="old" after="new" value={10} />);
    const slider = screen.getByRole('slider', { name: 'Compare before and after' });
    fireEvent.change(slider, { target: { value: '80' } });
    expect(slider).toHaveValue('10');
  });
});
