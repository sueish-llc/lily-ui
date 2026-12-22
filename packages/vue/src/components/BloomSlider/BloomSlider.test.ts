import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/vue';
import BloomSlider from './BloomSlider.vue';

describe('BloomSlider', () => {
  it('is a native range whose flower follows the value', async () => {
    const { emitted, rerender } = render(BloomSlider, {
      props: { modelValue: 2 },
      attrs: { min: 1, max: 5, 'aria-label': 'Guests', class: 'mine' },
    });
    const slider = screen.getByRole('slider', { name: 'Guests' });
    const root = slider.parentElement!;
    const flower = () => root.style.getPropertyValue('--lily-bloom-slider-value');
    expect(root.className).toBe('lily-bloom-slider mine');
    expect(slider.className).toBe('lily-bloom-slider__input');
    expect(flower()).toBe('0.2500');
    await fireEvent.update(slider, '4');
    expect(emitted()['update:modelValue']).toEqual([[4]]);
    await waitFor(() => expect(flower()).toBe('0.7500'));
    await rerender({ modelValue: 5 });
    expect(flower()).toBe('1.0000');
  });
});
