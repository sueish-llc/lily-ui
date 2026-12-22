import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/vue';
import PetalCover from './PetalCover.vue';

describe('PetalCover', () => {
  it('uncovers the content, moves focus there and covers it again', async () => {
    const { emitted } = render(PetalCover, { slots: { default: '10% off' } });
    const content = screen.getByText('10% off');
    const button = screen.getByRole('button', { name: 'Blow the petals away' });
    expect(content).toHaveAttribute('inert');
    await fireEvent.click(button);
    expect(emitted().reveal).toHaveLength(1);
    expect(content).not.toHaveAttribute('inert');
    await waitFor(() => expect(content).toHaveFocus());
    await fireEvent.click(button);
    expect(content).toHaveAttribute('inert');
    expect(button).toHaveTextContent('Blow the petals away');
  });
});
