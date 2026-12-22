import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/vue';
import { Fragment, h } from 'vue';
import CardFan from './CardFan.vue';

describe('CardFan', () => {
  it('turns the cards of a v-for slot with buttons and arrow keys', async () => {
    const { container, emitted } = render(CardFan, {
      props: { label: 'Plans' },
      // A v-for in the slot arrives as a fragment.
      slots: { default: () => h(Fragment, [1, 2, 3].map((n) => h('p', { key: n }, `Card ${n}`))) },
    });
    const cards = Array.from(container.querySelectorAll('.lily-card-fan__card'));
    expect(cards).toHaveLength(3);
    expect(cards[1]).toHaveAttribute('inert');

    const next = screen.getByRole('button', { name: 'Next card' });
    await fireEvent.click(next);
    expect(cards[0]).toHaveAttribute('data-move', 'left');
    expect(cards[1]).toHaveAttribute('data-position', '0');
    expect(cards[1]).not.toHaveAttribute('inert');
    await fireEvent.keyDown(next, { key: 'ArrowLeft' });
    expect(cards[0]).toHaveAttribute('data-position', '0');
    expect(emitted('update:index')).toEqual([[1], [0]]);
  });
});
