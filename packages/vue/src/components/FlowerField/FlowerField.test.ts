import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/vue';
import FlowerField from './FlowerField.vue';

describe('FlowerField', () => {
  it('can stop the breeze and open the flowers without a pointer', async () => {
    const { container, emitted } = render(FlowerField, { slots: { default: 'Welcome' } });
    expect(screen.getByText('Welcome')).toHaveClass('lily-flower-field__content');
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true');
    await fireEvent.click(screen.getByRole('button', { name: 'Stop the breeze' }));
    expect(screen.getByRole('button', { name: 'Start the breeze' })).toBeInTheDocument();
    expect(emitted('update:breeze')).toEqual([[false]]);
    await fireEvent.click(screen.getByRole('button', { name: 'Open the flowers' }));
    expect(screen.getByRole('button', { name: 'Close the flowers' })).toBeInTheDocument();
  });
});
