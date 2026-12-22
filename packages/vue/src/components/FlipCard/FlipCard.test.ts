import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/vue';
import FlipCard from './FlipCard.vue';

describe('FlipCard', () => {
  it('turns with the button and leaves only the shown side usable', async () => {
    const { container, emitted } = render(FlipCard, { slots: { default: 'Front', back: 'Back' } });
    const sides = Array.from(container.querySelectorAll('.lily-flip-card__face'));
    const usable = () => sides.filter((side) => !side.hasAttribute('inert')).map((s) => s.textContent);
    expect(usable()).toEqual(['Front']);
    const button = screen.getByRole('button', { name: 'Flip the card' });
    await fireEvent.click(button);
    expect(usable()).toEqual(['Back']);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(emitted()['update:flipped']).toEqual([[true]]);
    await fireEvent.click(sides[1]!);
    expect(usable()).toEqual(['Front']);
  });
});
