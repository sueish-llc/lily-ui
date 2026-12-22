import { afterEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/vue';
import { Fragment, h } from 'vue';
import CardTable from './CardTable.vue';

afterEach(() => document.documentElement.removeAttribute('data-motion'));

describe('CardTable', () => {
  it('makes a card of each element of a v-for slot and reports a shuffle', async () => {
    document.documentElement.setAttribute('data-motion', 'none');
    const { emitted } = render(CardTable, {
      props: { label: 'Photos' },
      // A v-for in the slot arrives as a fragment.
      slots: { default: () => h(Fragment, ['A', 'B', 'C'].map((name) => h('p', { key: name }, name))) },
    });
    expect(screen.getByRole('group', { name: 'Photos' }).className).toBe('lily-card-table');
    const cards = screen.getAllByRole('listitem');
    expect(cards.map((card) => card.textContent)).toEqual(['A', 'B', 'C']);
    await fireEvent.click(screen.getByRole('button', { name: 'Shuffle' }));
    expect([0, 1, 2]).toContain((emitted().shuffle![0] as number[])[0]);
    await fireEvent.click(screen.getByRole('button', { name: 'Line up' }));
    expect(cards[2]!.style.getPropertyValue('--lily-card-table-x')).toBe('0.0px');
  });
});
