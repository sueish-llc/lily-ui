import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/vue';
import BloomToggle from './BloomToggle.vue';

describe('BloomToggle', () => {
  it('toggles, updates v-model and throws pollen only after a press', async () => {
    const { emitted } = render(BloomToggle, { props: { label: 'Favorite', size: 'lg' } });
    const button = screen.getByRole('button', { name: 'Favorite' });
    expect(button.className).toBe('lily-bloom-toggle lily-bloom-toggle--lg');
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveAttribute('data-burst', 'true');
    await fireEvent.click(button);
    expect(button).not.toHaveAttribute('data-burst');
    expect(emitted('update:modelValue')).toEqual([[true], [false]]);
  });
});
