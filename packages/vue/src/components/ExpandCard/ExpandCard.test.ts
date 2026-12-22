import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/vue';
import ExpandCard from './ExpandCard.vue';

describe('ExpandCard', () => {
  it('opens a dialog with the details and returns focus on Escape', async () => {
    render(ExpandCard, {
      props: { title: 'Sasayuri', summary: 'A pale pink lily' },
      slots: { default: 'It grows in the hills.' },
      attrs: { class: 'mine' },
    });
    const trigger = screen.getByRole('button', { name: 'Sasayuri' });
    expect(trigger.closest('article')!.className).toBe('mine lily-expand-card');
    trigger.focus();
    await fireEvent.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Sasayuri' });
    expect(dialog).toHaveTextContent('It grows in the hills.');
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });
});
