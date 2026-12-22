import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CardTable } from '../CardTable';
import { FlipCard, type FlipCardProps } from './FlipCard';

const setup = (props: FlipCardProps = {}) => {
  const { container } = render(
    <FlipCard data-testid="card" back={<a href="#back">Back</a>} {...props}>
      <a href="#front">Front</a>
    </FlipCard>,
  );
  const [front, back] = Array.from(container.querySelectorAll('.lily-flip-card__face'));
  const root = screen.getByTestId('card');
  Object.defineProperty(root, 'offsetWidth', { value: 200 });
  return { root, front: front!, back: back! };
};
const swipe = (target: Element, x: number) => {
  const at = (clientX: number) => ({ clientX, button: 0, pointerId: 1 });
  fireEvent.pointerDown(target, at(0));
  fireEvent.pointerMove(target, at(x / 2));
  fireEvent.pointerMove(target, at(x));
  fireEvent.pointerUp(target, at(x));
};
const angle = (root: HTMLElement) =>
  parseFloat((root.firstElementChild as HTMLElement).style.getPropertyValue('--lily-flip-card-angle'));

describe('FlipCard', () => {
  it('turns with the button and leaves only the shown side usable', () => {
    const onFlippedChange = vi.fn();
    const { front, back } = setup({ onFlippedChange });
    const button = screen.getByRole('button', { name: 'Flip the card', pressed: false });
    expect([front, back].map((side) => side.hasAttribute('inert'))).toEqual([false, true]);
    fireEvent.click(button);
    expect([front, back].map((side) => side.hasAttribute('inert'))).toEqual([true, false]);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(onFlippedChange).toHaveBeenCalledWith(true);
  });

  it('turns on a click on the card, but not on a link in it', () => {
    const { root, front } = setup();
    fireEvent.click(screen.getByText('Front'));
    expect(root).not.toHaveAttribute('data-flipped');
    fireEvent.click(front);
    expect(root).toHaveAttribute('data-flipped', 'true');
  });

  it('turns on in the direction of the swipe', () => {
    const { root } = setup();
    swipe(root, -120);
    expect(angle(root)).toBe(-180);
    fireEvent.click(root); // the click that ends the swipe
    expect(angle(root)).toBe(-180);
    swipe(root, -120);
    expect(angle(root)).toBe(-360);
    expect(root).not.toHaveAttribute('data-flipped');
  });

  it('stays as it is when controlled', () => {
    const onFlippedChange = vi.fn();
    const { root } = setup({ flipped: false, onFlippedChange });
    swipe(root, 150);
    expect(onFlippedChange).toHaveBeenCalledWith(true);
    expect(angle(root)).toBe(0);
  });

  it('is moved, not turned, by a drag on a CardTable', () => {
    render(
      <CardTable>
        <FlipCard data-testid="on-table">Front</FlipCard>
      </CardTable>,
    );
    const card = screen.getByTestId('on-table');
    swipe(card, 150);
    fireEvent.click(card); // the click that ends the drag
    expect(card).not.toHaveAttribute('data-flipped');
    fireEvent.click(card);
    expect(card).toHaveAttribute('data-flipped', 'true');
  });
});
