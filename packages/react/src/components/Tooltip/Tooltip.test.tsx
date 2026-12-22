import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Tooltip } from './Tooltip';

describe('Tooltip', () => {
  it('shows on focus and links via aria-describedby', async () => {
    render(
      <Tooltip content="Hint">
        <button>Trigger</button>
      </Tooltip>,
    );
    const btn = screen.getByRole('button', { name: 'Trigger' });
    btn.focus();
    const tip = await screen.findByRole('tooltip');
    expect(tip).toHaveTextContent('Hint');
    expect(btn).toHaveAttribute('aria-describedby', tip.id);
  });

  it('stays open while the pointer moves onto it', () => {
    render(
      <Tooltip content="Hint">
        <button>Trigger</button>
      </Tooltip>,
    );
    const button = screen.getByRole('button');
    fireEvent.mouseOver(button);
    const tip = screen.getByRole('tooltip');
    fireEvent.mouseOut(button, { relatedTarget: tip });
    expect(tip).toBeVisible();
    fireEvent.mouseOut(tip, { relatedTarget: document.body });
    expect(tip).not.toBeVisible();
  });
});
