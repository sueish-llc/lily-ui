import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ScrollArea } from './ScrollArea';

describe('ScrollArea', () => {
  it('applies axis and max-height', () => {
    const { container } = render(
      <ScrollArea axis="x" maxHeight={200}>
        x
      </ScrollArea>,
    );
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveClass('lily-scroll-area', 'lily-scroll-area--x');
    expect(el.style.maxHeight).toBe('200px');
  });

  it('can be scrolled with the keyboard, and is a region once named', () => {
    const { container, rerender } = render(<ScrollArea>x</ScrollArea>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.tabIndex).toBe(0);
    expect(el).not.toHaveAttribute('role');
    rerender(<ScrollArea aria-label="利用規約">x</ScrollArea>);
    expect(el).toHaveAttribute('role', 'region');
  });
});
