import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CardTable } from './CardTable';

const place = (card: HTMLElement) =>
  ['x', 'y', 'turn'].map((name) => parseFloat(card.style.getPropertyValue(`--lily-card-table-${name}`)));

/** jsdom has no layout: a 600 × 300 table with three 100 × 100 cards in a row. */
const layout = {
  offsetWidth: 100,
  offsetHeight: 100,
  clientWidth: 600,
  clientHeight: 300,
};

const setup = (onShuffle = vi.fn()) => {
  render(
    <CardTable onShuffle={onShuffle}>
      <p>A</p>
      <a href="#b">B</a>
      <p>C</p>
    </CardTable>,
  );
  const cards = screen.getAllByRole('listitem');
  cards.forEach((card, i) =>
    Object.defineProperties(card, { offsetLeft: { value: i * 200 }, offsetTop: { value: 100 } }),
  );
  return { cards, onShuffle };
};
const drag = (target: Element, x: number, y: number) => {
  const at = (clientX: number, clientY: number) => ({ clientX, clientY, button: 0, pointerId: 1 });
  fireEvent.pointerDown(target, at(0, 0));
  fireEvent.pointerMove(target, at(x / 2, y / 2));
  fireEvent.pointerMove(target, at(x, y));
  fireEvent.pointerUp(target, at(x, y));
};

describe('CardTable', () => {
  beforeEach(() => {
    for (const [name, value] of Object.entries(layout)) {
      vi.spyOn(HTMLElement.prototype, name as 'offsetWidth', 'get').mockReturnValue(value);
    }
    // Only the result matters here, not the flight.
    document.documentElement.setAttribute('data-motion', 'none');
  });
  afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.removeAttribute('data-motion');
  });

  it('shuffles without changing the reading order, reports the top card and lines up', () => {
    const { cards, onShuffle } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Shuffle' }));
    const chosen = onShuffle.mock.calls[0]![0] as number;
    const layer = (card: HTMLElement) =>
      Number(card.style.getPropertyValue('--lily-card-table-layer'));
    expect(Math.max(...cards.map(layer))).toBe(layer(cards[chosen]!));
    expect(place(cards[chosen]!)).toEqual([250 - chosen * 200, 0, 0]);
    expect(screen.getAllByRole('listitem').map((c) => c.textContent)).toEqual(['A', 'B', 'C']);
    fireEvent.click(screen.getByRole('button', { name: 'Line up' }));
    for (const card of cards) expect(place(card)).toEqual([0, 0, 0]);
  });

  it('follows a drag but keeps the card on the table', () => {
    const { cards } = setup();
    drag(cards[0]!, 80, -40);
    expect(place(cards[0]!).slice(0, 2)).toEqual([80, -40]);
    drag(cards[0]!, 2000, 2000);
    expect(place(cards[0]!).slice(0, 2)).toEqual([500, 100]);
  });

  it('opens a link on a click, not after a drag', () => {
    setup();
    const link = screen.getByRole('link');
    drag(link, 60, 0);
    expect(fireEvent.click(link)).toBe(false);
    expect(fireEvent.click(link)).toBe(true);
  });

  it('brings the card with keyboard focus to the top', () => {
    const { cards } = setup();
    fireEvent.pointerDown(cards[0]!, { button: 0, pointerId: 1 });
    fireEvent.pointerUp(cards[0]!, { pointerId: 1 });
    screen.getByRole('link').focus();
    const [a, b] = cards.map((c) => Number(c.style.getPropertyValue('--lily-card-table-layer')));
    expect(b).toBeGreaterThan(a!);
  });
});
