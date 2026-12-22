import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Navbar } from './Navbar';

describe('Navbar', () => {
  it('toggles the collapsible region', async () => {
    render(
      <Navbar brand="Lily">
        <a href="#docs">Docs</a>
      </Navbar>,
    );
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes when a link is followed, and keeps focus', async () => {
    render(
      <Navbar brand="Lily">
        <a href="#docs">Docs</a>
        <button type="button">Search</button>
      </Navbar>,
    );
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    await userEvent.click(toggle);
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(screen.getByRole('link', { name: 'Docs' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });
});
