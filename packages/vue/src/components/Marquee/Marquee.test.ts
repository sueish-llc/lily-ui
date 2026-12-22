import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/vue';
import { Fragment, h } from 'vue';
import Marquee from './Marquee.vue';

describe('Marquee', () => {
  it('makes an item of each element of a v-for slot, and stops with the button', async () => {
    const { emitted } = render(Marquee, {
      attrs: { 'aria-label': 'Shops' },
      slots: { default: () => h(Fragment, ['A', 'B'].map((name) => h('p', { key: name }, name))) },
    });
    expect(screen.getByRole('group', { name: 'Shops' }).className).toBe('lily-marquee');
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['A', 'B']);
    await fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(emitted()['update:paused']).toEqual([[true]]);
    expect(screen.getByRole('button', { name: 'Start' })).toBeTruthy();
  });
});
