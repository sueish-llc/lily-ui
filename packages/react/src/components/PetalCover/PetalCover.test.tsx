import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { PetalCover } from './PetalCover';

describe('PetalCover', () => {
  it('uncovers the content with the button, moves focus there and covers it again', () => {
    const onReveal = vi.fn();
    render(
      <PetalCover onReveal={onReveal}>
        <p>10% off</p>
      </PetalCover>,
    );
    const content = screen.getByText('10% off').parentElement!;
    const button = screen.getByRole('button', { name: 'Blow the petals away' });
    expect(content).toHaveAttribute('inert');
    fireEvent.click(button);
    expect(onReveal).toHaveBeenCalledOnce();
    expect(content).not.toHaveAttribute('inert');
    expect(content).toHaveFocus();
    expect(button).toHaveTextContent('Cover with petals');
    fireEvent.click(button);
    expect(content).toHaveAttribute('inert');
    expect(content.closest('.lily-petal-cover')).toHaveAttribute('data-state', 'covered');
  });
});
