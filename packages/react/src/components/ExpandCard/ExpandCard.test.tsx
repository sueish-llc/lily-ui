import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ExpandCard } from './ExpandCard';

const setup = () => {
  render(
    <ExpandCard title="Sasayuri" summary="A pale pink lily" media={<img src="a.png" alt="" />}>
      It grows in the hills.
    </ExpandCard>,
  );
  const trigger = screen.getByRole('button', { name: 'Sasayuri' });
  trigger.focus();
  return trigger;
};

afterEach(() => {
  delete (document as { startViewTransition?: unknown }).startViewTransition;
});

describe('ExpandCard', () => {
  it('opens a named dialog with the details and moves focus into it', () => {
    const trigger = setup();
    expect(screen.queryByText('It grows in the hills.')).toBeNull();
    fireEvent.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Sasayuri' });
    expect(dialog).toHaveTextContent('It grows in the hills.');
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
  });

  it.each([
    ['Escape', () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' })],
    ['the close button', () => fireEvent.click(screen.getByRole('button', { name: 'Close' }))],
  ])('closes with %s and returns focus to the card', (_name, close) => {
    const trigger = setup();
    fireEvent.click(trigger);
    close();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).toBe('');
  });

  it('hands the moving part from the card to the dialog, then cleans up', async () => {
    let finish = () => {};
    const run = vi.fn((update: () => Promise<void>) => {
      const done = update();
      return { ready: done, finished: new Promise<void>((resolve) => (finish = resolve)) };
    });
    Object.assign(document, { startViewTransition: run });
    const trigger = setup();
    await act(async () => void fireEvent.click(trigger));
    expect(document.querySelectorAll('[data-morph]')).toHaveLength(1);
    expect(screen.getByRole('dialog')).toHaveAttribute('data-morph');
    expect(document.documentElement).toHaveAttribute('data-lily-expand');
    await act(async () => finish());
    expect(document.querySelector('[data-morph]')).toBeNull();
    expect(document.documentElement).not.toHaveAttribute('data-lily-expand');
  });
});
