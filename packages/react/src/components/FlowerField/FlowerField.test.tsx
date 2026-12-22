import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { FlowerField } from './FlowerField';

describe('FlowerField', () => {
  it('shows its content over a drawing hidden from assistive technology', () => {
    const { container } = render(
      <FlowerField>
        <h1>Welcome</h1>
      </FlowerField>,
    );
    expect(screen.getByRole('heading', { name: 'Welcome' })).toBeInTheDocument();
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true');
  });

  it('can stop the breeze and open the flowers without a pointer', () => {
    const onBreezeChange = vi.fn();
    render(<FlowerField onBreezeChange={onBreezeChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Stop the breeze' }));
    expect(screen.getByRole('button', { name: 'Start the breeze' })).toBeInTheDocument();
    expect(onBreezeChange).toHaveBeenCalledWith(false);
    fireEvent.click(screen.getByRole('button', { name: 'Open the flowers' }));
    expect(screen.getByRole('button', { name: 'Close the flowers' })).toBeInTheDocument();
  });
});
