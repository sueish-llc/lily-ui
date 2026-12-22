import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CardFan } from './CardFan';

const setup = (onIndexChange = vi.fn()) => {
  const view = render(
    <CardFan label="Plans" onIndexChange={onIndexChange}>
      <a href="#light">Light</a>
      <p>Standard</p>
      <label>
        Seats <input />
      </label>
    </CardFan>,
  );
  const cards = Array.from(view.container.querySelectorAll<HTMLElement>('.lily-card-fan__card'));
  return { ...view, cards, onIndexChange };
};
const positions = (cards: HTMLElement[]) => cards.map((c) => c.dataset.position);

// jsdom has no PointerEvent; these events carry the fields the drag reads.
const pointer = (el: Element, type: string, clientX: number) => {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX });
  Object.assign(event, { pointerId: 1 });
  fireEvent(el, event);
};

describe('CardFan', () => {
  it('exposes only the front card and wraps around with the buttons', () => {
    const { cards, onIndexChange } = setup();
    expect(positions(cards)).toEqual(['0', '1', '2']);
    expect(cards[0]).not.toHaveAttribute('inert');
    expect(cards[1]).toHaveAttribute('inert');
    expect(cards[1]).toHaveAttribute('aria-hidden', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Previous card' }));
    expect(positions(cards)).toEqual(['1', '2', '0']);
    expect(screen.getByText('3 / 3')).toHaveAttribute('aria-live', 'polite');
    fireEvent.click(screen.getByRole('button', { name: 'Next card' }));
    expect(onIndexChange.mock.calls).toEqual([[2], [0]]);
  });

  it('turns with the arrow keys, except inside a text field', () => {
    const { cards } = setup();
    const next = screen.getByRole('button', { name: 'Next card' });
    fireEvent.keyDown(next, { key: 'ArrowLeft' });
    expect(cards[2]).toHaveAttribute('data-position', '0');
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'ArrowRight' });
    expect(cards[2]).toHaveAttribute('data-position', '0');
    fireEvent.keyDown(next, { key: 'ArrowRight' });
    expect(cards[0]).toHaveAttribute('data-position', '0');
  });

  it('keeps focus in the component when the focused card leaves', () => {
    setup();
    const link = screen.getByRole('link');
    link.focus();
    fireEvent.keyDown(link, { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: 'Next card' })).toHaveFocus();
  });

  it('throws the front card after a long drag and returns it after a short one', () => {
    const { cards } = setup();
    const link = screen.getByRole('link');
    pointer(link, 'pointerdown', 200);
    pointer(link, 'pointermove', 170);
    expect(cards[0]!.style.getPropertyValue('--lily-card-fan-x')).toBe('-30px');
    // Let time pass, so this is a slow release and not a flick.
    pointer(link, 'pointermove', 170);
    pointer(link, 'pointerup', 170);
    expect(cards[0]).toHaveAttribute('data-position', '0');

    pointer(link, 'pointerdown', 200);
    pointer(link, 'pointermove', 80);
    pointer(link, 'pointerup', 80);
    expect(cards[0]).toHaveAttribute('data-move', 'left');
    expect(cards[1]).toHaveAttribute('data-position', '0');
    // The click that ends the drag must not follow the link.
    expect(fireEvent.click(link)).toBe(false);
  });

  it('needs no controls for a single card', () => {
    render(<CardFan>Only</CardFan>);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
