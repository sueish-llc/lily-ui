import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/vue';
import { Fragment, h } from 'vue';
import ScrollStack from './ScrollStack.vue';

describe('ScrollStack', () => {
  it('makes a card of each element of a v-for slot', () => {
    render(ScrollStack, {
      slots: { default: () => h(Fragment, ['A', 'B'].map((name) => h('p', { key: name }, name))) },
    });
    expect(screen.getByRole('list').className).toBe('lily-scroll-stack');
    expect(screen.getAllByRole('listitem').map((card) => card.textContent)).toEqual(['A', 'B']);
  });
});
