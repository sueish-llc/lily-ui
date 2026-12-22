import { afterEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/vue';
import BeforeAfter from './BeforeAfter.vue';

afterEach(() => document.documentElement.removeAttribute('data-motion'));

describe('BeforeAfter', () => {
  it('moves the edge with a named slider that tells its value', async () => {
    document.documentElement.setAttribute('data-motion', 'none');
    const { container, emitted } = render(BeforeAfter, {
      props: { ariaLabel: 'Compare the kitchen' },
      slots: { before: 'old', after: 'new' },
    });
    const slider = screen.getByRole('slider', { name: 'Compare the kitchen' });
    await fireEvent.update(slider, '80');
    expect(emitted()['update:modelValue']).toEqual([[80]]);
    expect(slider.getAttribute('aria-valuetext')).toBe('Before 80%');
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue('--lily-before-after-place')).toBe('80.00%');
  });
});
